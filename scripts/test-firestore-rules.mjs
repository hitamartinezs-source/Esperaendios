import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc
} from "firebase/firestore";

const projectId = "demo-espera-en-dios";
const rules = await readFile(new URL("../firestore.rules", import.meta.url), "utf8");
const env = await initializeTestEnvironment({ projectId, firestore: { rules } });

const memberAccess = (db, uid) => doc(db, "memberAccess", uid);
const memberProfile = (db, id) => doc(db, "members", id);
const memberCalendar = (db, id, year = "2026") =>
  doc(db, "members", id, "calendarYears", year);

async function redeemInvitation(db, uid, code) {
  const inviteRef = doc(db, "invitations", code);
  const accessRef = memberAccess(db, uid);

  await runTransaction(db, async transaction => {
    const invitationSnap = await transaction.get(inviteRef);
    const accessSnap = await transaction.get(accessRef);
    if (accessSnap.exists()) throw new Error("Session already linked");
    if (!invitationSnap.exists()) throw new Error("Invitation unavailable");

    const invitation = invitationSnap.data();
    transaction.update(inviteRef, {
      status: "used",
      claimedByUid: uid,
      usedAt: serverTimestamp()
    });
    transaction.set(accessRef, {
      memberId: invitation.memberId,
      role: "member",
      active: true,
      createdAt: serverTimestamp(),
      inviteId: code
    });
    transaction.set(memberProfile(db, invitation.memberId), {
      displayName: "Charlie",
      joinedAt: serverTimestamp(),
      sharingConsent: true,
      sharingConsentAt: serverTimestamp()
    });
  });
}

async function redeemDeviceCode(db, uid, code) {
  const codeRef = doc(db, "deviceCodes", code);
  const accessRef = memberAccess(db, uid);

  await runTransaction(db, async transaction => {
    const codeSnap = await transaction.get(codeRef);
    const accessSnap = await transaction.get(accessRef);
    if (accessSnap.exists()) throw new Error("Device already linked");
    if (!codeSnap.exists()) throw new Error("Device code unavailable");

    const deviceCode = codeSnap.data();
    transaction.update(codeRef, {
      used: true,
      claimedByUid: uid,
      usedAt: serverTimestamp()
    });
    transaction.set(accessRef, {
      memberId: deviceCode.memberId,
      role: deviceCode.role,
      active: true,
      createdAt: serverTimestamp(),
      deviceCodeId: code
    });
  });
}

try {
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    for (const [uid, memberId, role] of [
      ["admin-uid", "member-admin", "admin"],
      ["alice-uid", "member-alice", "member"],
      ["bob-uid", "member-bob", "member"]
    ]) {
      await setDoc(memberAccess(db, uid), {
        memberId, role, active: true, createdAt: new Date()
      });
      await setDoc(memberProfile(db, memberId), {
        displayName: memberId,
        joinedAt: new Date(),
        sharingConsent: true,
        sharingConsentAt: new Date()
      });
      await setDoc(memberCalendar(db, memberId), {
        year: "2026",
        statuses: { "2026-12-01": "clear" },
        updatedAt: new Date()
      });
    }
  });

  const admin = env.authenticatedContext("admin-uid").firestore();
  const alice = env.authenticatedContext("alice-uid").firestore();
  const bob = env.authenticatedContext("bob-uid").firestore();
  const guest = env.unauthenticatedContext().firestore();

  // Grupo: todos los miembros activos pueden leer perfiles y calendarios.
  await assertSucceeds(getDoc(memberCalendar(alice, "member-bob")));
  await assertSucceeds(getDoc(memberCalendar(bob, "member-alice")));
  await assertSucceeds(getDoc(memberProfile(alice, "member-bob")));
  await assertSucceeds(getDocs(collection(alice, "members")));
  await assertSucceeds(getDoc(memberCalendar(admin, "member-alice")));

  // Solicitudes de apoyo: lectura del grupo, alta/borrado propios y rechazo de terceros.
  const aliceHelpRequest = doc(alice, "helpRequests", "member-alice");
  await assertSucceeds(setDoc(aliceHelpRequest, {
    memberId: "member-alice",
    displayName: "Alicia",
    status: "active",
    createdAt: serverTimestamp()
  }));
  await assertSucceeds(getDoc(aliceHelpRequest));
  await assertSucceeds(getDoc(doc(bob, "helpRequests", "member-alice")));
  await assertSucceeds(getDocs(collection(bob, "helpRequests")));
  await assertFails(getDoc(doc(guest, "helpRequests", "member-alice")));
  await assertFails(setDoc(doc(alice, "helpRequests", "member-bob"), {
    memberId: "member-bob",
    displayName: "Bob",
    status: "active",
    createdAt: serverTimestamp()
  }));
  await assertFails(deleteDoc(doc(bob, "helpRequests", "member-alice")));
  await assertFails(updateDoc(aliceHelpRequest, { status: "resolved" }));
  await assertSucceeds(deleteDoc(aliceHelpRequest));

  // Visitantes y miembros normales no pueden leer accesos privados de otros.
  await assertFails(getDoc(memberCalendar(guest, "member-alice")));
  await assertFails(getDoc(memberProfile(guest, "member-alice")));
  await assertFails(getDoc(memberAccess(guest, "alice-uid")));
  await assertFails(getDoc(memberAccess(alice, "bob-uid")));
  await assertFails(getDocs(collection(alice, "memberAccess")));
  await assertSucceeds(getDoc(memberAccess(alice, "alice-uid")));
  await assertSucceeds(getDocs(collection(admin, "memberAccess")));

  // Cada persona solo puede modificar y borrar su propio calendario.
  await assertSucceeds(setDoc(memberCalendar(alice, "member-alice"), {
    year: "2026",
    statuses: { "2026-12-02": "fall" },
    updatedAt: serverTimestamp()
  }));
  await assertFails(setDoc(memberCalendar(alice, "member-bob"), {
    year: "2026",
    statuses: { "2026-12-02": "fall" },
    updatedAt: serverTimestamp()
  }));
  await assertFails(deleteDoc(memberCalendar(alice, "member-bob")));
  await assertSucceeds(deleteDoc(memberCalendar(alice, "member-alice")));
  await assertFails(setDoc(memberCalendar(alice, "member-alice", "2026"), {
    year: "2025",
    statuses: {},
    updatedAt: serverTimestamp()
  }));
  await assertFails(setDoc(memberCalendar(alice, "member-alice"), {
    year: "2026",
    statuses: {},
    updatedAt: serverTimestamp(),
    extraField: true
  }));
  const tooManyStatuses = Object.fromEntries(
    Array.from({ length: 367 }, (_, index) => [
      `2026-${String(Math.floor(index / 31) + 1).padStart(2, "0")}-${String(index % 31 + 1).padStart(2, "0")}`,
      "clear"
    ])
  );
  await assertFails(setDoc(memberCalendar(alice, "member-alice"), {
    year: "2026",
    statuses: tooManyStatuses,
    updatedAt: serverTimestamp()
  }));

  // Solo se puede cambiar el nombre propio, no el consentimiento ni otro perfil.
  await assertSucceeds(updateDoc(memberProfile(alice, "member-alice"), {
    displayName: "Alicia"
  }));
  await assertFails(updateDoc(memberProfile(alice, "member-alice"), {
    sharingConsent: false
  }));
  await assertFails(updateDoc(memberProfile(alice, "member-bob"), {
    displayName: "Nombre cambiado"
  }));
  await assertFails(deleteDoc(memberProfile(alice, "member-alice")));

  // Invitaciones: solo el administrador crea; el canje crea acceso y perfil de forma atómica.
  const inviteCode = "123456789012345678";
  await assertFails(setDoc(doc(alice, "invitations", "111111111111111111"), {
    memberId: "member-forbidden",
    status: "active",
    createdAt: serverTimestamp()
  }));
  await assertSucceeds(setDoc(doc(admin, "invitations", inviteCode), {
    memberId: "member-charlie",
    status: "active",
    createdAt: serverTimestamp()
  }));
  const charlie = env.authenticatedContext("charlie-uid").firestore();
  await assertSucceeds(redeemInvitation(charlie, "charlie-uid", inviteCode));
  await assertSucceeds(getDoc(memberProfile(charlie, "member-charlie")));
  await assertSucceeds(getDoc(memberAccess(charlie, "charlie-uid")));
  await assertFails(updateDoc(memberAccess(charlie, "charlie-uid"), {
    role: "admin"
  }));
  const secondClaim = env.authenticatedContext("second-charlie-uid").firestore();
  await assertFails(redeemInvitation(secondClaim, "second-charlie-uid", inviteCode));
  await assertFails(getDocs(collection(charlie, "invitations")));

  // Códigos temporales: solo el dueño crea; el canje es de un solo uso y conserva el rol.
  const deviceCode = "A".repeat(43);
  await assertSucceeds(setDoc(doc(alice, "deviceCodes", deviceCode), {
    memberId: "member-alice",
    role: "member",
    expiresAt: Timestamp.fromMillis(Date.now() + 10 * 60 * 1000),
    used: false,
    createdAt: serverTimestamp()
  }));
  const aliceSecondDevice = env.authenticatedContext("alice-second-device").firestore();
  await assertSucceeds(redeemDeviceCode(aliceSecondDevice, "alice-second-device", deviceCode));
  await assertSucceeds(getDoc(memberCalendar(aliceSecondDevice, "member-alice")));
  const aliceThirdDevice = env.authenticatedContext("alice-third-device").firestore();
  await assertFails(redeemDeviceCode(aliceThirdDevice, "alice-third-device", deviceCode));
  await assertFails(getDocs(collection(alice, "deviceCodes")));

  // Notificaciones push: cada dispositivo solo puede registrar su propia suscripción.
  const alicePush = doc(alice, "pushSubscriptions", "alice-uid");
  await assertSucceeds(setDoc(alicePush, {
    memberId: "member-alice",
    token: "fcm-token-" + "a".repeat(80),
    enabled: true,
    updatedAt: serverTimestamp()
  }));
  await assertSucceeds(getDoc(alicePush));
  await assertFails(getDoc(doc(bob, "pushSubscriptions", "alice-uid")));
  await assertFails(getDocs(collection(alice, "pushSubscriptions")));
  await assertFails(setDoc(doc(bob, "pushSubscriptions", "bob-uid"), {
    memberId: "member-alice",
    token: "fcm-token-" + "b".repeat(80),
    enabled: true,
    updatedAt: serverTimestamp()
  }));
  await assertSucceeds(deleteDoc(alicePush));

  // La cola de mensajes solo puede ser creada y consultada por el administrador.
  const adminNotice = doc(admin, "notificationQueue", "notice-test");
  await assertSucceeds(setDoc(adminNotice, {
    title: "Un mensaje para hoy",
    body: "No estás solo: sigue caminando con esperanza.",
    targetMemberId: "",
    status: "pending",
    createdAt: serverTimestamp(),
    createdBy: "admin-uid"
  }));
  await assertSucceeds(getDocs(collection(admin, "notificationQueue")));
  await assertFails(getDocs(collection(alice, "notificationQueue")));
  await assertFails(setDoc(doc(alice, "notificationQueue", "notice-forbidden"), {
    title: "Mensaje ajeno",
    body: "Este mensaje no debe poder publicarlo un miembro.",
    targetMemberId: "member-alice",
    status: "pending",
    createdAt: serverTimestamp(),
    createdBy: "alice-uid"
  }));
  await assertFails(updateDoc(adminNotice, { status: "sent" }));

  // Revocar un dispositivo bloquea inmediatamente su acceso a datos del grupo.
  await assertFails(updateDoc(memberAccess(alice, "alice-uid"), { active: false }));
  await assertSucceeds(updateDoc(memberAccess(admin, "alice-uid"), { active: false }));
  await assertFails(getDoc(memberCalendar(alice, "member-bob")));
  await assertFails(setDoc(memberCalendar(alice, "member-alice"), {
    year: "2026",
    statuses: { "2026-12-03": "clear" },
    updatedAt: serverTimestamp()
  }));
  await assertSucceeds(getDoc(memberCalendar(bob, "member-alice")));
  await assertSucceeds(updateDoc(memberAccess(admin, "alice-uid"), { active: true }));
  await assertSucceeds(getDoc(memberCalendar(alice, "member-bob")));

  console.log("OK: lectura del grupo, escritura propia, perfiles, consentimiento, invitaciones de un uso, códigos temporales, administración y revocación.");
} finally {
  await env.cleanup();
}
