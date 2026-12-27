import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { AuthContext } from "./useAuth";
import { queryClient } from "../lib/queryClient";

function clearPrivateData() {
  queryClient.removeQueries({
    predicate: ({ queryKey }) => String(queryKey[0]).startsWith("admin-"),
  });
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(auth));
  const [accessError, setAccessError] = useState("");
  useEffect(() => {
    if (!auth) return;
    let stopAccess;
    let verificationTimer;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      stopAccess?.();
      clearTimeout(verificationTimer);
      clearPrivateData();
      setCurrentUser(null);
      setAuthLoading(Boolean(user));
      if (!user) return;
      setAccessError("");
      function deny(message) {
        if (auth.currentUser?.uid !== user.uid) return;
        clearTimeout(verificationTimer);
        setAccessError(message);
        setCurrentUser(null);
        clearPrivateData();
        setAuthLoading(false);
        void signOut(auth).catch(() =>
          setAccessError("Please close this tab and sign in again."),
        );
      }
      // A cached permission alone must never open the dashboard.
      verificationTimer = setTimeout(
        () =>
          deny("Verification timed out. Check your connection and try again."),
        15000,
      );
      stopAccess = onSnapshot(
        doc(db, "admins", user.uid),
        { includeMetadataChanges: true },
        (snapshot) => {
          if (auth.currentUser?.uid !== user.uid) return;
          if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites)
            return;
          if (snapshot.data()?.enabled !== true) {
            deny("This account does not have administrator access.");
            return;
          }
          clearTimeout(verificationTimer);
          setCurrentUser(user);
          setAuthLoading(false);
        },
        () => deny("Could not verify administrator access. Please try again."),
      );
    });
    return () => {
      unsubscribe();
      clearTimeout(verificationTimer);
      stopAccess?.();
    };
  }, []);
  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        accessError,
        isAdmin: Boolean(currentUser),
        logout: () => signOut(auth),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
