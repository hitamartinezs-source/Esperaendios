import { firebaseConfig, firebaseConfigured, firebaseVapidKey } from "./firebase-config.js";

function createNumericInviteCode() {
  let code = "";
  while (code.length < 18) {
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < 250) code += String(byte % 10);
      if (code.length === 18) break;
    }
  }
  return code;
}

const $ = id => document.getElementById(id);
const gate = $("accessGate");
const form = $("inviteForm");
const deviceForm = $("deviceForm");
const status = $("accessStatus");
const inviteFromQr = new URLSearchParams(location.search).get("invite");
if (inviteFromQr && /^[0-9]{18}$/.test(inviteFromQr)) $("inviteCode").value = inviteFromQr;


if (!firebaseConfigured) {
  // The local prototype remains usable until the owner adds their public
  // Firebase web-app configuration. It is not a private/shared deployment.
  document.documentElement.dataset.backend = "local";
} else {
  document.body.classList.add("auth-required");
  gate.hidden = false;
  status.textContent = "Conectando con el acceso privado…";

  try {
    const version = "13.4.0";
    const [appSdk, authSdk, dbSdk] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-firestore.js`)
    ]);

    const app = appSdk.initializeApp(firebaseConfig);
    const auth = authSdk.getAuth(app);
    // Keep anonymous authentication across page refreshes and browser restarts.
    await authSdk.setPersistence(auth, authSdk.browserLocalPersistence);
    const db = dbSdk.getFirestore(app);

    // FCM es opcional: si el navegador no lo admite, el resto de la web sigue funcionando.
    let messagingSdk = null;
    let messaging = null;
    try {
      messagingSdk = await import(`https://www.gstatic.com/firebasejs/${version}/firebase-messaging.js`);
      if (await messagingSdk.isSupported()) messaging = messagingSdk.getMessaging(app);
    } catch (error) {
      console.info("Las notificaciones push no están disponibles en este navegador.", error);
    }
    let ownMemberId = null;
    let selectedMemberId = null;
    let profiles = new Map();
    let calendars = new Map();
    let calendarUnsubs = new Map();
    let membersUnsub = null;
    let accessUnsub = null;
    let ownAccessUnsub = null;
    let helpRequestsUnsub = null;
    let notificationHistoryUnsub = null;
    let ownDisplayName = "";
    let accessRecords = [];
    let inviteCodeToCopy = "";
    let inviteUrlToCopy = "";
    let deviceCodeToCopy = "";
    let currentRole = "member";
    const pendingMarks = new Set();

    function showGate(message) {
      document.body.classList.add("auth-required");
      gate.hidden = false;
      status.textContent = message || "Introduce tu invitación personal para continuar.";
    }

    function showApp() {
      gate.hidden = true;
      document.body.classList.remove("auth-required");
    }

    function stopCalendarSync(keepOwnAccess = false) {
      if (membersUnsub) membersUnsub();
      membersUnsub = null;
      if (accessUnsub) accessUnsub();
      accessUnsub = null;
      if (!keepOwnAccess && ownAccessUnsub) ownAccessUnsub();
      if (!keepOwnAccess) ownAccessUnsub = null;
      if (helpRequestsUnsub) helpRequestsUnsub();
      helpRequestsUnsub = null;
      if (notificationHistoryUnsub) notificationHistoryUnsub();
      notificationHistoryUnsub = null;
      window.ESPERA_APPLY_HELP_REQUESTS?.([], ownMemberId, ownDisplayName);
      accessRecords = [];
      for (const unsubscribe of calendarUnsubs.values()) unsubscribe();
      calendarUnsubs.clear();
      profiles = new Map();
      calendars = new Map();
    }

    function applySelectedCalendar() {
      if (!ownMemberId || !selectedMemberId) return;
      const marks = calendars.get(selectedMemberId) || {};
      const displayName = profiles.get(selectedMemberId)?.displayName || "Miembro";
      window.ESPERA_APPLY_REMOTE_MARKS?.(marks, selectedMemberId, ownMemberId, displayName);
    }

    function publishGroupOverview() {
      const entries = [...profiles.entries()].map(([id, profile]) => ({
        id,
        displayName: profile.displayName || "Miembro",
        statuses: calendars.get(id) || {}
      }));
      window.ESPERA_APPLY_GROUP_OVERVIEW?.(entries);
    }

    window.ESPERA_SELECT_MEMBER = memberId => {
      if (!profiles.has(memberId)) return;
      selectedMemberId = memberId;
      const select = $("calendarMemberSelect");
      if (select) select.value = memberId;
      applySelectedCalendar();
    };

    function renderMemberSelector() {
      const select = $("calendarMemberSelect");
      select.replaceChildren();
      for (const [id, profile] of profiles) {
        const option = document.createElement("option");
        option.value = id;
        option.textContent = id === ownMemberId ? profile.displayName + " (tú)" : profile.displayName;
        select.append(option);
      }
      if (!profiles.has(selectedMemberId)) selectedMemberId = profiles.has(ownMemberId) ? ownMemberId : profiles.keys().next().value;
      if (selectedMemberId) select.value = selectedMemberId;
      applySelectedCalendar();
      publishGroupOverview();
      renderDeviceAdminList();
      renderNotificationRecipients();
    }

    function renderNotificationRecipients() {
      const select = $("notificationTarget");
      if (!select) return;
      const previous = select.value || "all";
      select.replaceChildren();
      const everyone = document.createElement("option");
      everyone.value = "all";
      everyone.textContent = "Todos los hermanos";
      select.append(everyone);
      for (const [id, profile] of profiles) {
        const option = document.createElement("option");
        option.value = id;
        option.textContent = profile.displayName || "Hermano";
        select.append(option);
      }
      select.value = profiles.has(previous) ? previous : "all";
    }

    function watchMemberCalendar(memberId) {
      if (calendarUnsubs.has(memberId)) return;
      const yearsRef = dbSdk.collection(db, "members", memberId, "calendarYears");
      const unsubscribe = dbSdk.onSnapshot(yearsRef, snapshot => {
        const dailyStatuses = {};
        snapshot.forEach(yearDocument => {
          const yearData = yearDocument.data();
          const yearStatuses = yearData.statuses || {};
          for (const [day, status] of Object.entries(yearStatuses)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(day)
              && day.startsWith(yearDocument.id + "-")
              && (status === "fall" || status === "clear")) {
              dailyStatuses[day] = status;
            }
          }
        });
        calendars.set(memberId, dailyStatuses);
        if (selectedMemberId === memberId) applySelectedCalendar();
        publishGroupOverview();
      }, () => window.ESPERA_REMOTE_ERROR?.("No se ha podido actualizar un calendario. Comprueba tu conexión."));
      calendarUnsubs.set(memberId, unsubscribe);
    }

    function startHelpRequestWatch() {
      if (helpRequestsUnsub) helpRequestsUnsub();
      helpRequestsUnsub = dbSdk.onSnapshot(dbSdk.collection(db, "helpRequests"), snapshot => {
        const requests = snapshot.docs
          .map(item => ({ id: item.id, ...item.data() }))
          .filter(item => item.status === "active");
        requests.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || 0;
          const bTime = b.createdAt?.toMillis?.() || 0;
          return bTime - aTime;
        });
        window.ESPERA_APPLY_HELP_REQUESTS?.(requests, ownMemberId, ownDisplayName);
      }, () => window.ESPERA_HELP_ERROR?.("No se han podido actualizar las solicitudes de apoyo."));
    }

    function startCalendarSync() {
      stopCalendarSync();
      startHelpRequestWatch();
      membersUnsub = dbSdk.onSnapshot(dbSdk.collection(db, "members"), snapshot => {
        const nextProfiles = new Map();
        snapshot.forEach(item => nextProfiles.set(item.id, item.data()));
        for (const [id, unsubscribe] of calendarUnsubs) {
          if (!nextProfiles.has(id)) {
            unsubscribe();
            calendarUnsubs.delete(id);
            calendars.delete(id);
          }
        }
        profiles = nextProfiles;
        for (const id of profiles.keys()) watchMemberCalendar(id);
        if (!selectedMemberId || !profiles.has(selectedMemberId)) selectedMemberId = ownMemberId;
        renderMemberSelector();
        publishGroupOverview();
      }, () => window.ESPERA_REMOTE_ERROR?.("No se ha podido cargar la lista de miembros."));
    }

    function renderDeviceAdminList() {
      const list = $("deviceAdminList");
      if (!list) return;
      list.replaceChildren();
      if (!accessRecords.length) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "Todavía no hay dispositivos registrados.";
        list.append(empty);
        return;
      }
      for (const record of accessRecords) {
        const row = document.createElement("div");
        row.className = "device-admin-row";
        const info = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = profiles.get(record.memberId)?.displayName || "Miembro";
        const detail = document.createElement("p");
        const deviceName = record.uid === auth.currentUser?.uid ? "Este dispositivo" : "Dispositivo · " + record.uid.slice(-6);
        const roleName = record.role === "admin" ? "Administrador" : "Miembro";
        const stateName = record.active ? "Activo" : "Revocado";
        const created = record.createdAt?.toDate ? " · " + record.createdAt.toDate().toLocaleDateString("es-ES") : "";
        detail.textContent = roleName + " · " + deviceName + " · " + stateName + created;
        info.append(title, detail);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn soft";
        button.textContent = record.active ? "Revocar" : "Reactivar";
        button.disabled = record.uid === auth.currentUser?.uid;
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            await dbSdk.updateDoc(dbSdk.doc(db, "memberAccess", record.uid), { active: !record.active });
            $("deviceAdminStatus").textContent = record.active ? "Se ha revocado el acceso del dispositivo." : "Se ha reactivado el dispositivo.";
          } catch {
            $("deviceAdminStatus").textContent = "No se ha podido cambiar el acceso. Comprueba los permisos.";
            button.disabled = false;
          }
        });
        row.append(info, button);
        list.append(row);
      }
    }

    function startDeviceAdminWatch() {
      if (accessUnsub) accessUnsub();
      accessUnsub = dbSdk.onSnapshot(dbSdk.collection(db, "memberAccess"), snapshot => {
        accessRecords = snapshot.docs.map(item => ({ uid: item.id, ...item.data() }));
        renderDeviceAdminList();
      }, () => {
        $("deviceAdminStatus").textContent = "No se ha podido cargar la lista de dispositivos.";
      });
    }

    function startNotificationHistoryWatch() {
      if (notificationHistoryUnsub) notificationHistoryUnsub();
      const historyQuery = dbSdk.query(
        dbSdk.collection(db, "notificationQueue"),
        dbSdk.orderBy("createdAt", "desc"),
        dbSdk.limit(8)
      );
      notificationHistoryUnsub = dbSdk.onSnapshot(historyQuery, snapshot => {
        const list = $("notificationHistory");
        if (!list) return;
        list.replaceChildren();
        if (snapshot.empty) {
          const empty = document.createElement("p");
          empty.className = "muted";
          empty.textContent = "Todavía no has preparado ningún mensaje.";
          list.append(empty);
          return;
        }
        snapshot.forEach(documentSnapshot => {
          const data = documentSnapshot.data();
          const item = document.createElement("article");
          const title = document.createElement("strong");
          title.textContent = data.title || "Notificación";
          const body = document.createElement("p");
          body.textContent = data.body || "";
          const targetName = data.targetMemberId
            ? (profiles.get(data.targetMemberId)?.displayName || "Un hermano")
            : "Todos los hermanos";
          const stateName = data.status === "sent" ? "Enviado"
            : data.status === "partial" ? "Envío parcial"
            : data.status === "failed" ? "No enviado"
            : data.status === "sending" ? "Enviando"
            : "Pendiente de envío";
          const date = data.sentAt?.toDate?.() || data.createdAt?.toDate?.();
          const details = document.createElement("p");
          details.textContent = targetName + " · " + stateName
            + (date ? " · " + date.toLocaleString("es-ES") : "");
          item.append(title, body, details);
          list.append(item);
        });
      }, () => {
        const list = $("notificationHistory");
        if (list) list.textContent = "No se ha podido cargar el historial.";
      });
    }

    function watchOwnAccess(userId) {
      if (ownAccessUnsub) ownAccessUnsub();
      ownAccessUnsub = dbSdk.onSnapshot(dbSdk.doc(db, "memberAccess", userId), snapshot => {
        if (!snapshot.exists() || snapshot.data().active !== true) {
          stopCalendarSync(true);
          showGate("El acceso de este dispositivo ha sido revocado. Contacta con el administrador.");
          return;
        }
        if (document.body.classList.contains("auth-required") && ownMemberId) {
          loadAccount(auth.currentUser).catch(() => showGate("No se ha podido restaurar el acceso. Comprueba la conexión."));
          return;
        }
        const updatedRole = snapshot.data().role;
        if (updatedRole && updatedRole !== currentRole) {
          currentRole = updatedRole;
          $("adminInvitePanel").hidden = updatedRole !== "admin";
          $("deviceAdminPanel").hidden = updatedRole !== "admin";
          $("adminNotificationsPanel").hidden = updatedRole !== "admin";
          if (updatedRole === "admin") { startDeviceAdminWatch(); startNotificationHistoryWatch(); }
          else if (notificationHistoryUnsub) { notificationHistoryUnsub(); notificationHistoryUnsub = null; }
          else if (accessUnsub) { accessUnsub(); accessUnsub = null; }
        }
      }, () => window.ESPERA_REMOTE_ERROR?.("No se ha podido comprobar el estado de este dispositivo."));
    }

    async function loadAccount(user) {
      const accessRef = dbSdk.doc(db, "memberAccess", user.uid);
      const accessSnap = await dbSdk.getDoc(accessRef);
      if (!accessSnap.exists()) {
        // During first-time invitation redemption, auth state can fire before
        // the transaction creates memberAccess. Keep this anonymous session
        // alive so the invitation transaction can finish.
        stopCalendarSync();
        ownMemberId = null;
        showGate("Esta sesión todavía no está vinculada a un miembro. Introduce una invitación válida.");
        return;
      }
      if (accessSnap.data().active !== true) {
        const revokedAccess = accessSnap.data();
        ownMemberId = revokedAccess.memberId;
        currentRole = revokedAccess.role;
        showGate("El acceso de este dispositivo está revocado. Contacta con el administrador para reactivarlo.");
        watchOwnAccess(user.uid);
        return;
      }
      const access = accessSnap.data();
      const memberRef = dbSdk.doc(db, "members", access.memberId);
      const memberSnap = await dbSdk.getDoc(memberRef);
      if (!memberSnap.exists()) {
        showGate("No se ha encontrado el perfil asociado. Contacta con el administrador.");
        return;
      }
      ownMemberId = access.memberId;
      ownDisplayName = memberSnap.data().displayName || "Miembro";
      selectedMemberId = ownMemberId;
      window.ESPERA_APPLY_REMOTE_MARKS?.({}, ownMemberId, ownMemberId);
      showApp();
      currentRole = access.role;
      $("adminInvitePanel").hidden = access.role !== "admin";
      $("deviceCodePanel").hidden = false;
      $("deviceAdminPanel").hidden = access.role !== "admin";
      $("adminNotificationsPanel").hidden = access.role !== "admin";
      $("pushNotificationPanel").hidden = false;
      startCalendarSync();
      if (access.role === "admin") {
        startDeviceAdminWatch();
        startNotificationHistoryWatch();
      } else if (notificationHistoryUnsub) {
        notificationHistoryUnsub();
        notificationHistoryUnsub = null;
      }
      refreshPushStatus();
      watchOwnAccess(user.uid);
      status.textContent = "";
    }

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const code = $("inviteCode").value.trim();
      const displayName = $("displayName").value.trim();
      if (!$("sharingConsent").checked) {
        status.textContent = "Para entrar debes aceptar que los miembros activos vean tus registros y estadísticas.";
        return;
      }
      if (displayName.length < 1 || displayName.length > 32) {
        status.textContent = "El nombre visible debe tener entre 1 y 32 caracteres.";
        return;
      }
      if (!/^[0-9]{18}$/.test(code)) {
        status.textContent = "Comprueba el número personal de 18 cifras.";
        return;
      }
      const submit = $("inviteSubmit");
      submit.disabled = true;
      status.textContent = "Comprobando tu invitación…";
      try {
        if (!auth.currentUser) await authSdk.signInAnonymously(auth);
        const user = auth.currentUser;
        const invitationRef = dbSdk.doc(db, "invitations", code);
        const accessRef = dbSdk.doc(db, "memberAccess", user.uid);
        await dbSdk.runTransaction(db, async transaction => {
          const invitationSnap = await transaction.get(invitationRef);
          const accessSnap = await transaction.get(accessRef);
          if (accessSnap.exists()) throw new Error("Esta sesión ya está vinculada a una cuenta.");
          if (!invitationSnap.exists()) throw new Error("La invitación no existe o ya se ha utilizado.");
          const invitation = invitationSnap.data();
          if (invitation.status !== "active")
            throw new Error("Este QR ya se ha utilizado o ha sido revocado.");
          const memberId = invitation.memberId;
          if (typeof memberId !== "string" || memberId.length < 10) throw new Error("La invitación no es válida.");
          transaction.update(invitationRef, {
            status: "used",
            claimedByUid: user.uid,
            usedAt: dbSdk.serverTimestamp()
          });
          transaction.set(accessRef, {
            memberId,
            role: "member",
            active: true,
            createdAt: dbSdk.serverTimestamp(),
            inviteId: code
          });
          transaction.set(dbSdk.doc(db, "members", memberId), {
            displayName,
            joinedAt: dbSdk.serverTimestamp(),
            sharingConsent: true,
            sharingConsentAt: dbSdk.serverTimestamp()
          });
        });
        history.replaceState({}, "", location.pathname);
        await loadAccount(user);
      } catch (error) {
        status.textContent = error?.message?.includes("permission")
          ? "No se ha podido validar la invitación. El administrador debe comprobar la configuración de seguridad."
          : (error?.message || "No se ha podido completar el acceso. Inténtalo de nuevo.");
      } finally {
        submit.disabled = false;
      }
    });

    $("showDeviceForm").addEventListener("click", () => {
      form.hidden = true;
      $("showDeviceForm").hidden = true;
      deviceForm.hidden = false;
      status.textContent = "Introduce el código temporal generado desde tu otro dispositivo.";
      $("deviceCode").focus();
    });

    $("backInviteForm").addEventListener("click", () => {
      deviceForm.hidden = true;
      form.hidden = false;
      $("showDeviceForm").hidden = false;
      status.textContent = "";
    });

    deviceForm.addEventListener("submit", async event => {
      event.preventDefault();
      const code = $("deviceCode").value.trim();
      if (!/^[A-Za-z0-9_-]{32,64}$/.test(code)) {
        status.textContent = "Comprueba el código temporal.";
        return;
      }
      const submit = $("deviceSubmit");
      submit.disabled = true;
      status.textContent = "Vinculando este dispositivo…";
      try {
        if (!auth.currentUser) await authSdk.signInAnonymously(auth);
        const user = auth.currentUser;
        const codeRef = dbSdk.doc(db, "deviceCodes", code);
        const accessRef = dbSdk.doc(db, "memberAccess", user.uid);
        await dbSdk.runTransaction(db, async transaction => {
          const codeSnap = await transaction.get(codeRef);
          const accessSnap = await transaction.get(accessRef);
          if (accessSnap.exists()) throw new Error("Esta sesión ya está vinculada a una cuenta.");
          if (!codeSnap.exists()) throw new Error("El código no existe o ya se ha utilizado.");
          const deviceCode = codeSnap.data();
          if (deviceCode.used !== false || !deviceCode.expiresAt || deviceCode.expiresAt.toMillis() <= Date.now())
            throw new Error("El código ha caducado o ya se ha utilizado.");
          if (typeof deviceCode.memberId !== "string" || !["admin", "member"].includes(deviceCode.role))
            throw new Error("El código temporal no es válido.");
          transaction.update(codeRef, {
            used: true,
            claimedByUid: user.uid,
            usedAt: dbSdk.serverTimestamp()
          });
          transaction.set(accessRef, {
            memberId: deviceCode.memberId,
            role: deviceCode.role,
            active: true,
            createdAt: dbSdk.serverTimestamp(),
            deviceCodeId: code
          });
        });
        await loadAccount(user);
      } catch (error) {
        status.textContent = error?.message?.includes("permission")
          ? "No se ha podido vincular el dispositivo. Comprueba las reglas de seguridad."
          : (error?.message || "No se ha podido vincular el dispositivo.");
      } finally {
        submit.disabled = false;
      }
    });

    $("createDeviceCodeBtn").addEventListener("click", async () => {
      const button = $("createDeviceCodeBtn");
      button.disabled = true;
      $("deviceCodeStatus").textContent = "Generando código temporal…";
      try {
        const bytes = new Uint8Array(32);
        crypto.getRandomValues(bytes);
        const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
        const expiresAt = dbSdk.Timestamp.fromDate(new Date(Date.now() + 30 * 60 * 1000));
        await dbSdk.setDoc(dbSdk.doc(db, "deviceCodes", code), {
          memberId: ownMemberId,
          role: currentRole,
          expiresAt,
          used: false,
          createdAt: dbSdk.serverTimestamp()
        });
        deviceCodeToCopy = code;
        $("deviceCodeOutput").textContent = code;
        $("deviceCodeOutput").hidden = false;
        $("copyDeviceCodeBtn").hidden = false;
        $("deviceCodeStatus").textContent = "Código válido durante 30 minutos y para un solo uso. Introdúcelo únicamente en tu otro dispositivo.";
      } catch {
        $("deviceCodeStatus").textContent = "No se ha podido generar el código. Inténtalo de nuevo.";
      } finally {
        button.disabled = false;
      }
    });

    $("requestHelpBtn").addEventListener("click", async () => {
      if (!ownMemberId) return;
      const reading = $("helpReading");
      if (reading) {
        reading.hidden = false;
        reading.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      const button = $("requestHelpBtn");
      button.disabled = true;
      $("helpStatus").textContent = "Avisando al grupo…";
      try {
        const requestRef = dbSdk.doc(db, "helpRequests", ownMemberId);
        const existing = await dbSdk.getDoc(requestRef);
        if (existing.exists()) {
          $("helpStatus").textContent = "Tu solicitud ya está visible para el grupo.";
          return;
        }
        await dbSdk.setDoc(requestRef, {
          memberId: ownMemberId,
          displayName: ownDisplayName,
          status: "active",
          createdAt: dbSdk.serverTimestamp()
        });
        $("helpStatus").textContent = "Solicitud enviada. Tus hermanos podrán verla cuando tengan la aplicación abierta.";
      } catch {
        $("helpStatus").textContent = "No se ha podido enviar la solicitud. Comprueba la conexión y las reglas de Firestore.";
      } finally {
        button.disabled = false;
      }
    });

    $("resolveHelpBtn").addEventListener("click", async () => {
      if (!ownMemberId) return;
      const button = $("resolveHelpBtn");
      button.disabled = true;
      $("helpStatus").textContent = "Actualizando…";
      try {
        const requestId = window.ESPERA_OWN_HELP_REQUEST_ID || ownMemberId;
        await dbSdk.deleteDoc(dbSdk.doc(db, "helpRequests", requestId));
        window.ESPERA_OWN_HELP_REQUEST_ID = null;
        $("helpStatus").textContent = "Solicitud retirada. Seguimos caminando juntos.";
      } catch {
        $("helpStatus").textContent = "No se ha podido retirar la solicitud. Inténtalo de nuevo.";
      } finally {
        button.disabled = false;
      }
    });

    async function refreshPushStatus() {
      const enableButton = $("enablePushBtn");
      const disableButton = $("disablePushBtn");
      const pushStatus = $("pushNotificationStatus");
      if (!enableButton || !disableButton || !pushStatus) return;

      if (!messaging || !("Notification" in window) || !("serviceWorker" in navigator)) {
        pushStatus.textContent = "Este navegador o dispositivo no admite notificaciones push. Puedes seguir utilizando la web con normalidad.";
        enableButton.disabled = true;
        disableButton.hidden = true;
        return;
      }
      if (!firebaseVapidKey || firebaseVapidKey.length < 20) {
        pushStatus.textContent = "Falta terminar la configuración de notificaciones del proyecto. El administrador debe añadir la clave pública VAPID.";
        enableButton.disabled = true;
        disableButton.hidden = true;
        return;
      }
      enableButton.disabled = Notification.permission === "denied";
      if (Notification.permission === "denied") {
        pushStatus.textContent = "Las notificaciones están bloqueadas en el navegador. Puedes habilitarlas desde los ajustes del sitio.";
        disableButton.hidden = true;
        return;
      }
      try {
        const subscription = await dbSdk.getDoc(dbSdk.doc(db, "pushSubscriptions", auth.currentUser.uid));
        const active = subscription.exists() && subscription.data().enabled === true;
        enableButton.hidden = active;
        disableButton.hidden = !active;
        pushStatus.textContent = active
          ? "Este dispositivo está preparado para recibir los avisos de Espera en Dios."
          : "Las notificaciones están desactivadas en este dispositivo.";
      } catch {
        pushStatus.textContent = "No se ha podido comprobar el estado de las notificaciones.";
      }
    }

    $("enablePushBtn").addEventListener("click", async () => {
      const button = $("enablePushBtn");
      button.disabled = true;
      $("pushNotificationStatus").textContent = "Preparando las notificaciones…";
      try {
        if (!messaging || !firebaseVapidKey) throw new Error("La configuración de notificaciones todavía no está completa.");
        if (!("Notification" in window) || !("serviceWorker" in navigator)) {
          throw new Error("Este navegador no admite notificaciones push.");
        }
        let permission = Notification.permission;
        if (permission !== "granted") permission = await Notification.requestPermission();
        if (permission !== "granted") {
          throw new Error(permission === "denied"
            ? "Has bloqueado las notificaciones. Puedes permitirlas desde los ajustes del navegador."
            : "No se ha concedido permiso para enviar notificaciones.");
        }
        const registration = await navigator.serviceWorker.ready;
        const token = await messagingSdk.getToken(messaging, {
          vapidKey: firebaseVapidKey,
          serviceWorkerRegistration: registration
        });
        if (!token) throw new Error("No se ha podido registrar este dispositivo para recibir avisos.");
        await dbSdk.setDoc(dbSdk.doc(db, "pushSubscriptions", auth.currentUser.uid), {
          memberId: ownMemberId,
          token,
          enabled: true,
          updatedAt: dbSdk.serverTimestamp()
        }, { merge: true });
        $("pushNotificationStatus").textContent = "¡Listo! Este móvil recibirá los recordatorios y mensajes de la comunidad.";
        $("enablePushBtn").hidden = true;
        $("disablePushBtn").hidden = false;
      } catch (error) {
        $("pushNotificationStatus").textContent = error?.message || "No se han podido activar las notificaciones. Inténtalo de nuevo.";
        button.disabled = false;
      }
    });

    $("disablePushBtn").addEventListener("click", async () => {
      const button = $("disablePushBtn");
      button.disabled = true;
      $("pushNotificationStatus").textContent = "Desactivando las notificaciones…";
      try {
        if (messaging) await messagingSdk.deleteToken(messaging);
        await dbSdk.deleteDoc(dbSdk.doc(db, "pushSubscriptions", auth.currentUser.uid));
        $("pushNotificationStatus").textContent = "Las notificaciones se han desactivado en este dispositivo.";
        $("enablePushBtn").hidden = false;
        $("enablePushBtn").disabled = Notification.permission === "denied";
        button.hidden = true;
      } catch {
        $("pushNotificationStatus").textContent = "No se han podido desactivar las notificaciones. Inténtalo de nuevo.";
        button.disabled = false;
      }
    });

    $("sendCustomNotificationBtn").addEventListener("click", async () => {
      if (currentRole !== "admin" || !auth.currentUser) return;
      const title = $("notificationTitle").value.trim();
      const body = $("notificationBody").value.trim();
      const selectedTarget = $("notificationTarget").value || "all";
      if (!title || title.length > 60 || !body || body.length > 180) {
        $("notificationAdminStatus").textContent = "Escribe un título y un mensaje (máximo 60 y 180 caracteres).";
        return;
      }
      const button = $("sendCustomNotificationBtn");
      button.disabled = true;
      $("notificationAdminStatus").textContent = "Guardando el mensaje…";
      try {
        await dbSdk.addDoc(dbSdk.collection(db, "notificationQueue"), {
          title,
          body,
          targetMemberId: selectedTarget === "all" ? "" : selectedTarget,
          status: "pending",
          createdAt: dbSdk.serverTimestamp(),
          createdBy: auth.currentUser.uid
        });
        $("notificationTitle").value = "";
        $("notificationBody").value = "";
        $("notificationTarget").value = "all";
        $("notificationAdminStatus").textContent = "Mensaje preparado. Se enviará en la siguiente ejecución del servicio automático de notificaciones.";
      } catch {
        $("notificationAdminStatus").textContent = "No se ha podido preparar el mensaje. Comprueba que sigues teniendo permisos de administrador.";
      } finally {
        button.disabled = false;
      }
    });

    $("copyDeviceCodeBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(deviceCodeToCopy);
        $("deviceCodeStatus").textContent = "Código copiado. Úsalo en tu otro dispositivo antes de que caduque.";
      } catch {
        $("deviceCodeStatus").textContent = "Selecciona y copia el código que aparece arriba.";
      }
    });

    $("calendarMemberSelect").addEventListener("change", event => {
      selectedMemberId = event.target.value;
      applySelectedCalendar();
    });

    window.ESPERA_REMOTE_SET_STATUS = async (day, status) => {
      if (!ownMemberId || selectedMemberId !== ownMemberId) return false;
      if (status !== null && status !== "fall" && status !== "clear") return false;
      const pendingKey = ownMemberId + ":" + day;
      if (pendingMarks.has(pendingKey)) return false;
      pendingMarks.add(pendingKey);
      try {
        const year = day.slice(0, 4);
        const ref = dbSdk.doc(db, "members", ownMemberId, "calendarYears", year);
        await dbSdk.runTransaction(db, async transaction => {
          const existing = await transaction.get(ref);
          const dailyStatuses = existing.exists() ? { ...(existing.data().statuses || {}) } : {};
          if (status === null) delete dailyStatuses[day];
          else dailyStatuses[day] = status;
          if (!Object.keys(dailyStatuses).length) {
            if (existing.exists()) transaction.delete(ref);
          } else {
            transaction.set(ref, {
              year,
              statuses: dailyStatuses,
              updatedAt: dbSdk.serverTimestamp()
            });
          }
        });
        $("calendarStatus").textContent = status === "fall"
          ? "Se ha guardado: he caído."
          : status === "clear"
            ? "Se ha guardado: no he caído."
            : "Se ha eliminado el registro.";
        return true;
      } catch {
        window.ESPERA_REMOTE_ERROR?.("No se ha podido guardar el registro. Comprueba tu conexión e inténtalo de nuevo.");
        return false;
      } finally {
        pendingMarks.delete(pendingKey);
      }
    };

    $("createInviteBtn").addEventListener("click", async () => {
      const button = $("createInviteBtn");
      button.disabled = true;
      $("inviteAdminStatus").textContent = "Generando número personal…";
      try {
        if (!window.QRCode?.toCanvas) throw new Error("No se ha cargado el generador QR.");
        const code = createNumericInviteCode();
        const memberId = crypto.randomUUID();
        await dbSdk.setDoc(dbSdk.doc(db, "invitations", code), {
          memberId,
          status: "active",
          createdAt: dbSdk.serverTimestamp()
        });
        inviteCodeToCopy = code;
        inviteUrlToCopy = new URL("./", location.href).href + "?invite=" + code;
        $("inviteOutput").textContent = code;
        $("inviteQrWrap").hidden = false;
        await window.QRCode.toCanvas($("inviteQrCanvas"), inviteUrlToCopy, { width: 220, margin: 2 });
        $("inviteOutput").hidden = false;
        $("copyInviteBtn").hidden = false;
        $("inviteAdminStatus").textContent = "Número personal creado. Cópialo y entrégalo directamente a ese hermano; solo podrá utilizarse una vez. Solo se muestra aquí; guárdalo antes de cerrar esta página.";
      } catch {
        $("inviteAdminStatus").textContent = "No se ha podido crear el número personal. Comprueba que tu cuenta tenga rol de administrador.";
      } finally {
        button.disabled = false;
      }
    });

    $("copyInviteLinkBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(inviteUrlToCopy);
        $("inviteAdminStatus").textContent = "Enlace del QR copiado. Envíalo solo a su destinatario.";
      } catch {
        $("inviteAdminStatus").textContent = "No se pudo copiar el enlace; puedes compartir el QR mostrado.";
      }
    });

    $("copyInviteBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(inviteCodeToCopy);
        $("inviteAdminStatus").textContent = "Código copiado.";
      } catch {
        $("inviteAdminStatus").textContent = "Selecciona y copia el código que aparece arriba.";
      }
    });

    authSdk.onAuthStateChanged(auth, user => {
      if (!user) {
        showGate("Introduce tu invitación personal para entrar.");
        return;
      }
      loadAccount(user).catch(() => showGate("No se ha podido comprobar tu sesión. Comprueba la conexión."));
    });
  } catch (error) {
    document.body.classList.add("auth-required");
    gate.hidden = false;
    status.textContent = "No se ha podido cargar el acceso privado. La aplicación no abrirá los datos en modo local. Comprueba la configuración de Firebase.";
    console.error("Firebase initialization failed", error);
  }
}
