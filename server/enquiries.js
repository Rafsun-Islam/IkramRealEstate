import { createHmac } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";

const minute = 60000;
const ipWindow = 10 * minute;
const phoneWindow = 30 * minute;

function recent(snapshot, since) {
  return (snapshot.get("entries") ?? []).filter((entry) => entry.at > since);
}

export async function saveEnquiry({ db, secret }, ip, data, clock = Date.now) {
  // Separate namespace from the cron bearer token. Never persist network addresses.
  const digest = (purpose, value) =>
    createHmac("sha256", secret)
      .update("ikram:enquiry:" + purpose + ":" + value)
      .digest("hex");
  const phone = data.phone.replace(/^01/, "+8801");
  const guards = db.collection("enquiryGuards");
  const network = guards.doc(digest("network", ip));
  const number = guards.doc(digest("number", phone));
  const normalize = (value) =>
    value.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu, " ");
  const fingerprint = digest(
    "retry",
    JSON.stringify([phone, normalize(data.subject), normalize(data.message)]),
  );
  const message = db.collection("messages").doc();
  return db.runTransaction(async (tx) => {
    const [a, b] = await tx.getAll(network, number);
    const now = clock();
    const ips = recent(a, now - ipWindow);
    const phones = recent(b, now - phoneWindow);
    if (
      phones.some(
        (item) =>
          item.at > now - 10 * minute && item.fingerprint === fingerprint,
      )
    )
      return 0;
    const retry = Math.max(
      ips.length >= 5 ? ips[0].at + ipWindow - now : 0,
      phones.length >= 3 ? phones[0].at + phoneWindow - now : 0,
    );
    if (retry > 0) return Math.ceil(retry / 1000);
    tx.set(network, {
      entries: [...ips, { at: now }],
      expiresAt: new Date(now + ipWindow),
    });
    tx.set(number, {
      entries: [...phones, { at: now, fingerprint }],
      expiresAt: new Date(now + phoneWindow),
    });
    tx.create(message, {
      ...data,
      status: "unread",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return 0;
  });
}

// Only delete the versions we saw, in case a visitor submits again during cleanup.
export async function pruneGuards(db) {
  const expired = await db
    .collection("enquiryGuards")
    .where("expiresAt", "<=", new Date())
    .limit(400)
    .get();
  if (expired.empty) return;
  const batch = db.batch();
  for (const doc of expired.docs)
    batch.delete(doc.ref, { lastUpdateTime: doc.updateTime });
  await batch.commit();
}
