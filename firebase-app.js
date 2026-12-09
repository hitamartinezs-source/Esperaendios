import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const gate = $("accessGate");
const form = $("inviteForm");
const status = $("accessStatus");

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
    const db = dbSdk.getFirestore(app);
    let ownMemberId = null;
    let selectedMemberId = null;
    let profiles = new Map();
    let calendars = new Map();
    let calendarUnsubs = new Map();
    let membersUnsub = null;
    let inviteCodeToCopy = "";

    function showGate(message) {
      document.body.classList.add("auth-required");
      gate.hidden = false;
      status.textContent = message || "Introduce tu invitación personal para continuar.";
    }

    function showApp() {
      gate.hidden = true;
      document.body.classList.remove("auth-required");
      $("adminInvitePanel").hidden = false;
    }

    function stopCalendarSync() {
      if (membersUnsub) membersUnsub();
      membersUnsub = null;
      for (const unsubscribe of calendarUnsubs.values()) unsubscribe();
      calendarUnsubs.clear();
      profiles = new Map();
      calendars = new Map();
    }

    function applySelectedCalendar() {
      if (!ownMemberId || !selectedMemberId) return;
      const marks = calendars.get(selectedMemberId) || {};
      window.ESPERA_APPLY_REMOTE_MARKS?.(marks, selectedMemberId, ownMemberId);
    }

    function renderMemberSelector() {
      const select = $("calendarMemberSelect");
      const previous = selectedMemberId;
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
    }

    function watchMemberCalendar(memberId) {
      if (calendarUnsubs.has(memberId)) return;
      const fallsRef = dbSdk.collection(db, "members", memberId, "falls");
      const unsubscribe = dbSdk.onSnapshot(fallsRef, snapshot => {
        const marks = {};
        snapshot.forEach(item => { marks[item.id] = true; });
        calendars.set(memberId, marks);
        if (selectedMemberId === memberId) applySelectedCalendar();
      }, () => window.ESPERA_REMOTE_ERROR?.("No se ha podido actualizar un calendario. Comprueba tu conexión."));
      calendarUnsubs.set(memberId, unsubscribe);
    }

    function startCalendarSync() {
      stopCalendarSync();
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
      }, () => window.ESPERA_REMOTE_ERROR?.("No se ha podido cargar la lista de miembros."));
    }

    async function loadAccount(user) {
      const accessRef = dbSdk.doc(db, "memberAccess", user.uid);
      const accessSnap = await dbSdk.getDoc(accessRef);
      if (!accessSnap.exists() || accessSnap.data().active !== true) {
        stopCalendarSync();
        ownMemberId = null;
        showGate("Esta sesión todavía no está vinculada a un miembro. Introduce una invitación válida.");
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
      selectedMemberId = ownMemberId;
      showApp();
      $("adminInvitePanel").hidden = access.role !== "admin";
      startCalendarSync();
      status.textContent = "";
    }

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const code = $("inviteCode").value.trim();
      const displayName = $("displayName").value.trim();
      if (displayName.length < 1 || displayName.length > 32) {
        status.textContent = "El nombre visible debe tener entre 1 y 32 caracteres.";
        return;
      }
      if (!/^[A-Za-z0-9_-]{32,64}$/.test(code)) {
        status.textContent = "Comprueba el código de invitación.";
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
          if (invitation.status !== "active" || !invitation.expiresAt || invitation.expiresAt.toMillis() <= Date.now())
            throw new Error("La invitación ha caducado o ya se ha utilizado.");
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
            joinedAt: dbSdk.serverTimestamp()
          });
        });
        await loadAccount(user);
      } catch (error) {
        status.textContent = error?.message?.includes("permission")
          ? "No se ha podido validar la invitación. El administrador debe comprobar la configuración de seguridad."
          : (error?.message || "No se ha podido completar el acceso. Inténtalo de nuevo.");
      } finally {
        submit.disabled = false;
      }
    });

    $("calendarMemberSelect").addEventListener("change", event => {
      selectedMemberId = event.target.value;
      applySelectedCalendar();
    });

    window.ESPERA_REMOTE_TOGGLE = async (day, marked) => {
      if (!ownMemberId || selectedMemberId !== ownMemberId) return;
      try {
        const ref = dbSdk.doc(db, "members", ownMemberId, "falls", day);
        if (marked) {
          const dayDate = new Date(day + "T00:00:00.000Z");
          await dbSdk.setDoc(ref, { day: dbSdk.Timestamp.fromDate(dayDate), marked: true });
        } else {
          await dbSdk.deleteDoc(ref);
        }
        $("calendarStatus").textContent = marked ? "Día guardado en tu calendario." : "Se ha quitado la marca.";
      } catch {
        window.ESPERA_REMOTE_ERROR?.("No se ha podido guardar la marca. No se ha modificado el calendario.");
      }
    };

    window.ESPERA_REMOTE_CLEAR_MONTH = async (year, month) => {
      if (!ownMemberId || selectedMemberId !== ownMemberId) return;
      if (!confirm("¿Borrar todas tus marcas de este mes?")) return;
      try {
        const batch = dbSdk.writeBatch(db);
        const marks = calendars.get(ownMemberId) || {};
        for (const day of Object.keys(marks)) {
          const [y, m] = day.split("-").map(Number);
          if (y === year && m === month + 1) batch.delete(dbSdk.doc(db, "members", ownMemberId, "falls", day));
        }
        await batch.commit();
        $("calendarStatus").textContent = "Se han borrado tus marcas de este mes.";
      } catch {
        window.ESPERA_REMOTE_ERROR?.("No se han podido borrar las marcas. Inténtalo de nuevo.");
      }
    };

    $("createInviteBtn").addEventListener("click", async () => {
      const button = $("createInviteBtn");
      button.disabled = true;
      $("inviteAdminStatus").textContent = "Creando invitación…";
      try {
        const bytes = new Uint8Array(32);
        crypto.getRandomValues(bytes);
        const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
        const memberId = crypto.randomUUID();
        const expiresAt = dbSdk.Timestamp.fromDate(new Date(Date.now() + 7 * 86400000));
        await dbSdk.setDoc(dbSdk.doc(db, "invitations", code), {
          memberId,
          expiresAt,
          status: "active",
          createdAt: dbSdk.serverTimestamp()
        });
        inviteCodeToCopy = code;
        $("inviteOutput").textContent = code;
        $("inviteOutput").hidden = false;
        $("copyInviteBtn").hidden = false;
        $("inviteAdminStatus").textContent = "Código creado. Cópialo y entrégalo directamente a la persona invitada. Solo se muestra aquí; guárdalo antes de cerrar esta página.";
      } catch {
        $("inviteAdminStatus").textContent = "No se ha podido crear la invitación. Comprueba que tu cuenta tenga rol de administrador.";
      } finally {
        button.disabled = false;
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
