import { app } from "./firebaseApp";
import { initializeAuth, browserSessionPersistence } from "firebase/auth";
// Do not persist customer enquiries in IndexedDB on shared devices.
export const auth = app
  ? initializeAuth(app, { persistence: browserSessionPersistence })
  : null;
