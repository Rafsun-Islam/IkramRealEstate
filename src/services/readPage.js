import {
  getDocsFromServer,
  limit,
  orderBy,
  query,
  startAfter,
} from "firebase/firestore";

import { createPager } from "./pagination.js";
export const { readPage, readFilteredPage } = createPager({
  getDocs: getDocsFromServer,
  query,
  orderBy,
  startAfter,
  limit,
});
