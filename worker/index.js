const SESSION_COOKIE = "__Host-espera_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const encoder = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}

function randomToken(bytes = 32) {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function cookieValue(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

function cookieHeader(token, maxAge = SESSION_SECONDS) {
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}

function originAllowed(request, env) {
  if (!env.APP_ORIGIN) return false;
  try {
    return request.headers.get("Origin") === new URL(env.APP_ORIGIN).origin;
  } catch {
    return false;
  }
}

async function requireSession(request, env) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    "SELECT m.id, m.display_name FROM sessions s JOIN members m ON m.id=s.member_id WHERE s.token_hash=? AND s.expires_at>? AND m.status='active' LIMIT 1"
  ).bind(tokenHash, now).first();
  return row || null;
}

function validDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value &&
    value <= new Date().toISOString().slice(0, 10);
}

async function redeemInvitation(request, env) {
  if (!originAllowed(request, env)) return json({ error: "Origen no permitido." }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Solicitud no válida." }, 400); }
  const code = typeof body.code === "string" ? body.code.trim() : "";
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  if (code.length < 40 || code.length > 60 || !/^[A-Za-z0-9_-]+$/.test(code))
    return json({ error: "La invitación no es válida o ha caducado." }, 401);
  if (displayName.length < 1 || displayName.length > 32)
    return json({ error: "El nombre visible debe tener entre 1 y 32 caracteres." }, 400);

  const now = Math.floor(Date.now() / 1000);
  const memberId = crypto.randomUUID();
  const rawSession = randomToken();
  const invitationHash = await sha256(code);
  const sessionHash = await sha256(rawSession);
  const expiry = now + SESSION_SECONDS;

  // D1 batch is transactional. changes() ensures member/session creation only
  // follows a successful one-use invitation consumption.
  const results = await env.DB.batch([
    env.DB.prepare("UPDATE invitations SET consumed_at=?, used_by_member_id=? WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?")
      .bind(now, memberId, invitationHash, now),
    env.DB.prepare("INSERT INTO members (id, display_name, created_at, status) SELECT ?, ?, ?, 'active' WHERE changes()=1")
      .bind(memberId, displayName, now),
    env.DB.prepare("INSERT INTO sessions (token_hash, member_id, created_at, expires_at) SELECT ?, ?, ?, ? WHERE changes()=1")
      .bind(sessionHash, memberId, now, expiry)
  ]);
  if (!results[0]?.meta?.changes) return json({ error: "La invitación no es válida o ya se ha utilizado." }, 401);
  return json({ member: { id: memberId, displayName } }, 201, {
    "set-cookie": cookieHeader(rawSession)
  });
}

async function createInvitation(request, env) {
  if (!originAllowed(request, env)) return json({ error: "Origen no permitido." }, 403);
  const auth = request.headers.get("Authorization") || "";
  const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!env.ADMIN_KEY || !sameSecret(supplied, env.ADMIN_KEY)) return json({ error: "No autorizado." }, 401);
  let body = {};
  try { body = await request.json(); } catch {}
  const days = Number.isInteger(body.expiresInDays) ? body.expiresInDays : 7;
  if (days < 1 || days > 30) return json({ error: "La caducidad debe estar entre 1 y 30 días." }, 400);
  const code = randomToken();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + days * 86400;
  await env.DB.prepare("INSERT INTO invitations (id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), await sha256(code), now, expiresAt).run();
  // The raw invitation code is returned once and is never stored in D1.
  return json({ code, expiresAt }, 201);
}

async function getCalendar(env) {
  const result = await env.DB.prepare(
    "SELECT m.id AS memberId, m.display_name AS displayName, c.day AS day FROM members m LEFT JOIN calendar_marks c ON c.member_id=m.id WHERE m.status='active' ORDER BY m.created_at, c.day"
  ).all();
  const members = new Map();
  for (const row of result.results || []) {
    if (!members.has(row.memberId)) members.set(row.memberId, { memberId: row.memberId, displayName: row.displayName, days: [] });
    if (row.day) members.get(row.memberId).days.push(row.day);
  }
  return [...members.values()];
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    if (method === "GET" && url.pathname === "/api/health") return json({ ok: true });

    if (method === "POST" && url.pathname === "/api/invitations/redeem")
      return redeemInvitation(request, env);

    if (method === "POST" && url.pathname === "/api/admin/invitations")
      return createInvitation(request, env);

    if (method === "GET" && url.pathname === "/api/me") {
      const member = await requireSession(request, env);
      return member ? json({ member }) : json({ error: "Sesión no válida." }, 401);
    }

    if (method === "GET" && url.pathname === "/api/calendar") {
      const member = await requireSession(request, env);
      if (!member) return json({ error: "Sesión no válida." }, 401);
      return json({ members: await getCalendar(env) });
    }

    if (method === "POST" && url.pathname === "/api/calendar/marks") {
      if (!originAllowed(request, env)) return json({ error: "Origen no permitido." }, 403);
      const member = await requireSession(request, env);
      if (!member) return json({ error: "Sesión no válida." }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Solicitud no válida." }, 400); }
      if (!validDay(body.day) || typeof body.marked !== "boolean")
        return json({ error: "Fecha o marca no válida." }, 400);
      if (body.marked) {
        await env.DB.prepare("INSERT INTO calendar_marks (member_id, day, created_at) VALUES (?, ?, ?) ON CONFLICT(member_id, day) DO NOTHING")
          .bind(member.id, body.day, Math.floor(Date.now() / 1000)).run();
      } else {
        await env.DB.prepare("DELETE FROM calendar_marks WHERE member_id=? AND day=?")
          .bind(member.id, body.day).run();
      }
      return json({ ok: true });
    }

    if (method === "POST" && url.pathname === "/api/logout") {
      if (!originAllowed(request, env)) return json({ error: "Origen no permitido." }, 403);
      const token = cookieValue(request, SESSION_COOKIE);
      if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
      return json({ ok: true }, 200, { "set-cookie": cookieHeader("", 0) });
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "No encontrado." }, 404);
    return env.ASSETS.fetch(request);
  }
};
