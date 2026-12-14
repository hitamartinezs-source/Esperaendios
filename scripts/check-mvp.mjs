import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const [html, app, config, rules, hosting, sw, serverSource, packageSource] = await Promise.all([
  read("index.html"),
  read("firebase-app.js"),
  read("firebase-config.js"),
  read("firestore.rules"),
  read("firebase.json"),
  read("sw.js"),
  read("scripts/serve.mjs"),
  read("package.json")
]);

const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/.test(match[1]))
  .map(match => match[2])
  .filter(source => source.trim().length > 0);

assert.ok(inlineScripts.length >= 1, "index.html debe tener sus scripts principales");
for (const source of inlineScripts) new vm.Script(source);

const appWithoutImports = app.replace(/^import\s+[^;]+;\s*$/gm, "");
new vm.Script("(async function(){\n" + appWithoutImports + "\n})");
new vm.Script(config.replace(/^export const /gm, "const "));

const packageJson = JSON.parse(packageSource);
assert.equal(packageJson.scripts.dev, "node scripts/serve.mjs", "Debe existir el comando de vista previa local");
assert.equal(packageJson.scripts.check, "node scripts/check-mvp.mjs", "Debe existir el comando de comprobación");
new vm.Script(serverSource.replace(/^import .*;\s*$/gm, ""));

const firebase = JSON.parse(hosting);
assert.equal(firebase.hosting.public, ".", "Firebase Hosting debe servir la raíz");
assert.ok(firebase.hosting.ignore.includes("firestore.rules"), "Las reglas no deben publicarse como archivo web");
assert.ok(config.includes("REEMPLAZAR_API_KEY"), "La configuración debe seguir siendo una plantilla hasta configurar el proyecto");

const htmlIds = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(htmlIds).size, htmlIds.length, "Los IDs HTML no deben repetirse");
const domReferences = [
  ...[...html.matchAll(/\$\("([^"]+)"\)/g)].map(match => match[1]),
  ...[...app.matchAll(/\$\("([^"]+)"\)/g)].map(match => match[1])
];
for (const id of new Set(domReferences)) {
  assert.ok(htmlIds.includes(id), "No existe en index.html el elemento referenciado: " + id);
}

assert.ok(html.includes('id="accessGate"'), "Debe existir la pantalla de acceso");
assert.ok(html.includes('id="calendarMemberSelect"'), "Debe existir el selector de calendarios");
assert.ok(html.includes('id="setFall"') && html.includes('id="setClear"'), "El calendario debe permitir marcar caída y no caída");
assert.ok(html.includes('id="sharingConsent"'), "Debe explicarse que los calendarios son visibles al grupo");
assert.ok(app.includes('$("sharingConsent").checked'), "El alta debe exigir el consentimiento antes de crear la cuenta");
assert.ok(app.includes("sharingConsentAt"), "El alta debe guardar la fecha de aceptación");
assert.ok(rules.includes("request.resource.data.sharingConsent == true"), "Las reglas deben exigir consentimiento explícito al crear el perfil");

assert.ok(html.includes('id="streakCount"'), "Deben mostrarse estadísticas de racha");
assert.ok(html.includes('id="groupOverview"') && html.includes('id="groupStatsList"'), "Debe existir el resumen estadístico del grupo");
assert.ok(html.includes("ESPERA_APPLY_GROUP_OVERVIEW"), "La interfaz debe recibir las estadísticas del grupo");

assert.ok(html.includes("Sin registrar"), "Los días vacíos deben diferenciarse de los días sin caída");
assert.ok(html.includes("savedRaw!==null"), "Un calendario vacío guardado no debe recuperar marcas antiguas eliminadas");
assert.ok(!html.includes('id="helpView"'), "La versión MVP no debe cargar secciones secundarias");
assert.ok(html.includes('id="deviceForm"'), "Debe existir el flujo de vincular dispositivo");
assert.ok(html.includes('id="deviceAdminPanel"'), "Debe existir el panel de dispositivos del administrador");
assert.ok(html.includes("Modo de prueba local"), "El modo local debe identificarse claramente");

for (const feature of ["signInAnonymously", "runTransaction", "onSnapshot", "ESPERA_REMOTE_SET_STATUS", "ESPERA_APPLY_GROUP_OVERVIEW", "ESPERA_SELECT_MEMBER", "createDeviceCodeBtn", "updateDoc"]) {
  assert.ok(app.includes(feature), "Falta la función prevista: " + feature);
}

assert.ok(rules.includes("allow read, write: if false"), "Las reglas deben terminar en denegación por defecto");
assert.ok(rules.includes("inviteId.matches('^[0-9]{18}$')"), "Las invitaciones deben ser números aleatorios de 18 cifras");
assert.ok(rules.includes("QR personal, sin caducidad y de un solo uso"), "Las invitaciones QR no deben caducar");
assert.ok(!rules.slice(rules.indexOf("match /invitations/"), rules.indexOf("match /deviceCodes/")).includes("expiresAt"), "Las invitaciones no deben tener fecha de caducidad");
assert.ok(app.includes("createNumericInviteCode"), "El administrador debe generar números personales aleatorios");
assert.ok(app.includes("/^[0-9]{18}$/"), "La entrada debe validar el número personal de 18 cifras");
assert.ok(app.includes("QRCode.toCanvas"), "El administrador debe poder generar un QR");
assert.ok(app.includes("new URLSearchParams(location.search).get(" + String.fromCharCode(34) + "invite" + String.fromCharCode(34) + ")"), "El QR debe abrir la invitación en la aplicación");
assert.equal((rules.match(/match \/deviceCodes/g) || []).length, 1, "Debe existir una sola regla para deviceCodes");
assert.ok(rules.includes("data.role == resource.data.role"), "Los códigos de dispositivo deben conservar el rol autorizado");

assert.ok(rules.includes("match /calendarYears/{year}"), "Los registros deben agruparse por año para limitar lecturas");
assert.ok(rules.includes("request.resource.data.statuses is map"), "Cada documento anual debe guardar un mapa de estados");
assert.ok(rules.includes("request.resource.data.statuses.size() <= 366"), "Cada documento anual debe limitarse a 366 registros");
assert.ok(app.includes('"calendarYears", year'), "Las escrituras deben guardarse en el documento del año correspondiente");
const slash = String.fromCharCode(92);
const dateKeyPattern = "/^" + slash + "d{4}-" + slash + "d{2}-" + slash + "d{2}$/";
assert.ok(html.includes(dateKeyPattern), "La interfaz debe reconocer claves de fecha YYYY-MM-DD");
assert.ok(app.includes(dateKeyPattern), "La sincronización debe reconocer claves de fecha YYYY-MM-DD");
assert.ok(app.includes('status === "fall" || status === "clear"'), "La aplicación solo debe mostrar estados diarios válidos");

const staticBlock = sw.match(/const STATIC_ASSETS = \[([\s\S]*?)\];/);
assert.ok(staticBlock, "Debe existir una lista de recursos estáticos");
assert.ok(staticBlock[1].includes("./firebase-app.js"), "El módulo Firebase debe estar en la caché del shell");
assert.ok(!/firestore|api\//i.test(staticBlock[1]), "No se deben cachear datos ni respuestas privadas");

assert.ok(sw.includes('url.pathname.endsWith("/firebase-app.js")'), "El módulo Firebase debe refrescarse desde la red");
assert.ok(sw.includes('url.pathname.endsWith("/firebase-config.js")'), "La configuración debe refrescarse desde la red");
assert.equal((rules.match(/\{/g) || []).length, (rules.match(/\}/g) || []).length, "Las llaves de las reglas deben estar equilibradas");
assert.equal((rules.match(/\(/g) || []).length, (rules.match(/\)/g) || []).length, "Los paréntesis de las reglas deben estar equilibrados");

console.log("Comprobación estática correcta: interfaz, módulos, configuración, Hosting, reglas y caché.");
)"), "Las invitaciones deben ser números aleatorios de 18 cifras");
assert.ok(rules.includes("QR personal, sin caducidad y de un solo uso"), "Las invitaciones QR no deben caducar");
assert.ok(!rules.slice(rules.indexOf("match /invitations/"), rules.indexOf("match /deviceCodes/")).includes("expiresAt"), "Las invitaciones no deben tener fecha de caducidad");
assert.ok(app.includes("QRCode.toCanvas"), "El administrador debe poder generar un QR");
assert.ok(app.includes("new URLSearchParams(location.search).get(\"invite\")"), "El QR debe abrir la invitación en la aplicación");
assert.ok(app.includes("createNumericInviteCode"), "El administrador debe generar números personales aleatorios");
assert.ok(app.includes("/^[0-9]{18}$/"), "La entrada debe validar el número personal de 18 cifras");
assert.equal((rules.match(/match \/deviceCodes/g) || []).length, 1, "Debe existir una sola regla para deviceCodes");
assert.ok(rules.includes("data.role == resource.data.role"), "Los códigos de dispositivo deben conservar el rol autorizado");

assert.ok(rules.includes("match /calendarYears/{year}"), "Los registros deben agruparse por año para limitar lecturas");
assert.ok(rules.includes("request.resource.data.statuses is map"), "Cada documento anual debe guardar un mapa de estados");
assert.ok(rules.includes("request.resource.data.statuses.size() <= 366"), "Cada documento anual debe limitarse a 366 registros");
assert.ok(app.includes('"calendarYears", year'), "Las escrituras deben guardarse en el documento del año correspondiente");
const slash = String.fromCharCode(92);
const dateKeyPattern = "/^" + slash + "d{4}-" + slash + "d{2}-" + slash + "d{2}$/";
assert.ok(html.includes(dateKeyPattern), "La interfaz debe reconocer claves de fecha YYYY-MM-DD");
assert.ok(app.includes(dateKeyPattern), "La sincronización debe reconocer claves de fecha YYYY-MM-DD");
assert.ok(app.includes('status === "fall" || status === "clear"'), "La aplicación solo debe mostrar estados diarios válidos");

const staticBlock = sw.match(/const STATIC_ASSETS = \[([\s\S]*?)\];/);
assert.ok(staticBlock, "Debe existir una lista de recursos estáticos");
assert.ok(staticBlock[1].includes("./firebase-app.js"), "El módulo Firebase debe estar en la caché del shell");
assert.ok(!/firestore|api\//i.test(staticBlock[1]), "No se deben cachear datos ni respuestas privadas");

assert.ok(sw.includes('url.pathname.endsWith("/firebase-app.js")'), "El módulo Firebase debe refrescarse desde la red");
assert.ok(sw.includes('url.pathname.endsWith("/firebase-config.js")'), "La configuración debe refrescarse desde la red");
assert.equal((rules.match(/\{/g) || []).length, (rules.match(/\}/g) || []).length, "Las llaves de las reglas deben estar equilibradas");
assert.equal((rules.match(/\(/g) || []).length, (rules.match(/\)/g) || []).length, "Los paréntesis de las reglas deben estar equilibrados");

console.log("Comprobación estática correcta: interfaz, módulos, configuración, Hosting, reglas y caché.");
