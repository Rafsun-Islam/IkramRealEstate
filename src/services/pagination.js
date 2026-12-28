export function createPager({ getDocs, query, orderBy, startAfter, limit }) {
  // Read one extra record to avoid showing a button for an empty next page.
  async function readPage(collection, pageSize, lastDoc, newestFirst = true) {
    const snapshot = await getDocs(
      query(
        collection,
        ...(newestFirst ? [orderBy("createdAt", "desc")] : []),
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

  // Keep the cursor ordering stable even if an index finishes building between pages.
  async function readFilteredPage(source, pageSize, cursor) {
    const load = async (newestFirst) => {
      const page = await readPage(source, pageSize, cursor?.doc, newestFirst);
      return {
        ...page,
        lastDoc: page.lastDoc ? { doc: page.lastDoc, newestFirst } : null,
      };
    };
    if (cursor) return load(cursor.newestFirst);
    try {
      return await load(true);
    } catch (error) {
      if (error.code !== "failed-precondition" || !/index/i.test(error.message))
        throw error;
      return load(false);
    }
  }

  return { readPage, readFilteredPage };
}
