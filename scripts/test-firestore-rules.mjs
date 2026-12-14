import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

const projectId = "demo-espera-en-dios";
const rules = await readFile(new URL("../firestore.rules", import.meta.url), "utf8");
const env = await initializeTestEnvironment({ projectId, firestore: { rules } });

try {
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    for (const [uid, memberId] of [["alice-uid", "member-alice"], ["bob-uid", "member-bob"]]) {
      await setDoc(doc(db, "memberAccess", uid), {
        memberId, role: "member", active: true, createdAt: new Date()
      });
      await setDoc(doc(db, "members", memberId), {
        displayName: memberId, joinedAt: new Date(), sharingConsent: true, sharingConsentAt: new Date()
      });
      await setDoc(doc(db, "members", memberId, "calendarYears", "2026"), {
        year: "2026", statuses: { "2026-12-01": "clear" }, updatedAt: new Date()
      });
    }
  });

  const alice = env.authenticatedContext("alice-uid").firestore();
  const bob = env.authenticatedContext("bob-uid").firestore();
  const guest = env.unauthenticatedContext().firestore();

  await assertSucceeds(getDoc(doc(alice, "members/member-bob/calendarYears/2026")));
  await assertSucceeds(getDoc(doc(bob, "members/member-alice/calendarYears/2026")));
  await assertSucceeds(setDoc(doc(alice, "members/member-alice/calendarYears/2026"), {
    year: "2026", statuses: { "2026-12-02": "fall" }, updatedAt: serverTimestamp()
  }));
  await assertFails(setDoc(doc(alice, "members/member-bob/calendarYears/2026"), {
    year: "2026", statuses: { "2026-12-02": "fall" }, updatedAt: serverTimestamp()
  }));
  await assertFails(getDoc(doc(guest, "members/member-alice/calendarYears/2026")));

  console.log("OK: los miembros leen calendarios del grupo; cada uno solo modifica el suyo; visitantes bloqueados.");
} finally {
  await env.cleanup();
}
