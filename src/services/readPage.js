import {
  getDocsFromServer,
  limit,
  orderBy,
  query,
  startAfter,
} from "firebase/firestore";

// Read one extra record to avoid showing a button for an empty next page.
export async function readPage(collection, pageSize, lastDoc) {
  const snapshot = await getDocsFromServer(
    query(
      collection,
      orderBy("createdAt", "desc"),
      ...(lastDoc ? [startAfter(lastDoc)] : []),
      limit(pageSize + 1),
    ),
  );
  const docs = snapshot.docs;
  return {
    items: docs
      .slice(0, pageSize)
      .map((doc) => ({ ...doc.data(), id: doc.id })),
    lastDoc: docs.length > pageSize ? docs[pageSize - 1] : null,
  };
}
