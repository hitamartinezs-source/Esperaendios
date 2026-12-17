import { initializeApp, cert } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

const secret = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!secret) {
  throw new Error("Falta el secreto FIREBASE_SERVICE_ACCOUNT_JSON en GitHub Actions.");
}

const serviceAccount = JSON.parse(secret);
const app = initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore(app);
const messaging = getMessaging(app);

const APP_URL = "https://hitamartinezs-source.github.io/Esperaendios/";
const TIME_ZONE = "Europe/Madrid";

const schedules = {
  "20 14 * * 1-5": "weekday_1",
  "30 16 * * 1-5": "weekday_2",
  "30 19 * * 1-5": "weekday_3",
  "30 8 * * 0,6": "weekend_1",
  "30 10 * * 0,6": "weekend_2",
  "30 15 * * 0,6": "weekend_3",
  "30 18 * * 0,6": "weekend_4"
};

const content = {
  weekday_1: {
    title: "Un santo te acompaña",
    url: "santos.html",
    messages: [
      "¿Has descubierto quién es el santo de hoy? Entra y conoce a alguien que también aprendió a caminar con Dios.",
      "La santidad se construye paso a paso. Hoy puedes conocer la vida del santo que la Iglesia recuerda.",
      "No caminas solo: descubre el ejemplo del santo de hoy y pídele que te acompañe."
    ]
  },
  weekday_2: {
    title: "No bajes la guardia",
    messages: [
      "Hermano, no te rindas. La tentación no tiene la última palabra: vuelve a elegir el bien y pide ayuda si lo necesitas.",
      "«Velad y orad para no caer en la tentación» (Mt 26, 41). Haz una pausa y vuelve a poner el día en manos de Dios.",
      "Aunque hoy cueste, sigue adelante. Dios no se cansa de esperarte y tus hermanos caminan contigo."
    ]
  },
  weekday_3: {
    title: "Termina el día con Dios",
    messages: [
      "Antes de dormir, regálale a Dios un minuto: dale gracias, pídele perdón y entrégale lo que te preocupa.",
      "No te acuestes pensando que todo depende de ti. Reza por tus hermanos y descansa en el Señor.",
      "Mira cómo ha sido tu día sin miedo. Si has caído, levántate; si has perseverado, da gracias. Mañana volverás a empezar."
    ]
  },
  weekend_1: {
    title: "Comienza el día con Dios",
    messages: [
      "Buenos días, hermano. Antes de que el día se llene de cosas, dedica unos minutos al Señor. Él quiere caminar contigo.",
      "Empieza este día con una oración sencilla. No hace falta decir mucho: basta con presentarte ante Dios.",
      "Hoy tienes una nueva oportunidad para amar, servir y elegir el bien. Camina con esperanza."
    ]
  },
  weekend_2: {
    title: "El santo de hoy",
    url: "santos.html",
    messages: [
      "Haz una pequeña visita a «Santos que nos acompañan» y descubre el testimonio de quien celebramos hoy.",
      "Los santos no nacieron perfectos: dejaron que Dios transformara su vida. Conoce al santo de hoy.",
      "Busca un ejemplo de fe para este día. El santo de hoy puede darte una buena compañía."
    ]
  },
  weekend_3: {
    title: "Un momento para perseverar",
    messages: [
      "¿Cómo llevas el día, hermano? No dejes la oración para el final. Dios está contigo también en lo pequeño.",
      "Si hoy aparece la tentación, no luches a solas: aléjate de aquello que te hace caer y busca a un hermano.",
      "Una caída no es el final del camino. Levántate, confía en la misericordia de Dios y vuelve a empezar."
    ]
  },
  weekend_4: {
    title: "La paz del Señor",
    messages: [
      "Termina el día rezando por los demás. Quizá alguno de tus hermanos necesite hoy sentirse acompañado.",
      "Pon en manos de Dios lo que ha salido bien y lo que te ha costado. Él conoce tu corazón.",
      "Que el descanso de esta noche te ayude a volver mañana con esperanza. No estás solo."
    ]
  }
};

function madridDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short"
  }).format(date);
  return {
    date: values.year + "-" + values.month + "-" + values.day,
    weekend: weekday === "Sat" || weekday === "Sun"
  };
}

function stableIndex(value, size) {
  let hash = 0;
  for (const character of value) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) | 0;
  return Math.abs(hash) % size;
}

async function sendPush({ title, body, targetMemberId = "", tag, path = "" }) {
  let query = db.collection("pushSubscriptions");
  if (targetMemberId) query = query.where("memberId", "==", targetMemberId);
  const snapshot = await query.get();
  const recipients = [];

  for (const subscriptionDoc of snapshot.docs) {
    const subscription = subscriptionDoc.data();
    if (subscription.enabled !== true || typeof subscription.token !== "string") continue;

    // Una cuenta revocada no debe seguir recibiendo avisos en un móvil antiguo.
    const access = await db.doc("memberAccess/" + subscriptionDoc.id).get();
    if (!access.exists
      || access.data().active !== true
      || access.data().memberId !== subscription.memberId) {
      continue;
    }
    recipients.push({ ref: subscriptionDoc.ref, token: subscription.token });
  }

  let sentCount = 0;
  let failedCount = 0;
  for (let offset = 0; offset < recipients.length; offset += 500) {
    const batch = recipients.slice(offset, offset + 500);
    const response = await messaging.sendEachForMulticast({
      tokens: batch.map(item => item.token),
      notification: { title, body },
      data: {
        url: APP_URL + path,
        tag: tag || "espera-en-dios"
      },
      webpush: {
        notification: {
          icon: APP_URL + "icons/icon.svg",
          badge: APP_URL + "icons/icon.svg",
          tag: tag || "espera-en-dios",
          renotify: false
        },
        fcmOptions: { link: APP_URL + path }
      }
    });

    sentCount += response.successCount;
    failedCount += response.failureCount;

    const removals = [];
    response.responses.forEach((result, index) => {
      const code = result.error?.code || "";
      if (code === "messaging/registration-token-not-registered"
        || code === "messaging/invalid-registration-token") {
        removals.push(batch[index].ref.delete());
      }
    });
    if (removals.length) await Promise.all(removals);
  }

  return { total: recipients.length, sentCount, failedCount };
}

async function sendRoutine(slot) {
  const { date, weekend } = madridDateParts();
  const isWeekendSlot = slot.startsWith("weekend_");
  if (weekend !== isWeekendSlot) {
    console.log("Se omite el aviso rutinario: el día local no coincide con la franja.");
    return;
  }

  const runId = "routine_" + date + "_" + slot;
  const runRef = db.collection("notificationRuns").doc(runId);
  const claimed = await db.runTransaction(async transaction => {
    const current = await transaction.get(runRef);
    if (current.exists && ["sending", "sent", "no_subscribers"].includes(current.data().status)) {
      return false;
    }
    transaction.set(runRef, {
      date,
      slot,
      status: "sending",
      startedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return true;
  });
  if (!claimed) {
    console.log("Aviso rutinario ya procesado: " + runId);
    return;
  }

  const template = content[slot];
  const body = template.messages[stableIndex(date + "_" + slot, template.messages.length)];
  try {
    const result = await sendPush({
      title: template.title,
      body,
      tag: runId,
      path: template.url || ""
    });
    const finalStatus = result.sentCount === 0
      ? "no_subscribers"
      : result.failedCount > 0 ? "partial" : "sent";
    await runRef.update({
      status: finalStatus,
      sentCount: result.sentCount,
      failedCount: result.failedCount,
      finishedAt: FieldValue.serverTimestamp()
    });
    console.log("Aviso " + slot + ": " + result.sentCount + " enviados, " + result.failedCount + " fallidos.");
  } catch (error) {
    await runRef.update({
      status: "failed",
      errorMessage: String(error?.message || error).slice(0, 300),
      finishedAt: FieldValue.serverTimestamp()
    });
    throw error;
  }
}

async function processCustomQueue() {
  const pending = await db.collection("notificationQueue")
    .where("status", "==", "pending")
    .limit(20)
    .get();

  for (const item of pending.docs) {
    const claimedData = await db.runTransaction(async transaction => {
      const fresh = await transaction.get(item.ref);
      if (!fresh.exists || fresh.data().status !== "pending") return null;
      transaction.update(item.ref, {
        status: "sending",
        startedAt: FieldValue.serverTimestamp()
      });
      return fresh.data();
    });
    if (!claimedData) continue;

    try {
      const result = await sendPush({
        title: claimedData.title,
        body: claimedData.body,
        targetMemberId: claimedData.targetMemberId || "",
        tag: "custom-" + item.id
      });
      const state = result.sentCount === 0
        ? "failed"
        : result.failedCount > 0 ? "partial" : "sent";
      await item.ref.update({
        status: state,
        sentCount: result.sentCount,
        failedCount: result.failedCount,
        resultMessage: result.sentCount === 0
          ? "No hay dispositivos activos con notificaciones habilitadas para este destinatario."
          : "Envío procesado.",
        sentAt: FieldValue.serverTimestamp()
      });
      console.log("Mensaje personalizado " + item.id + ": " + state + ".");
    } catch (error) {
      await item.ref.update({
        status: "failed",
        resultMessage: String(error?.message || error).slice(0, 300),
        sentAt: FieldValue.serverTimestamp()
      });
      console.error("No se pudo enviar el mensaje " + item.id + ".", error);
    }
  }
}

const schedule = process.env.NOTIFICATION_SCHEDULE || "manual";
const slot = schedules[schedule];
if (slot) {
  await sendRoutine(slot);
} else if (schedule !== "manual") {
  console.warn("Franja automática desconocida: " + schedule);
}
await processCustomQueue();
