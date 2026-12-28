import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/adminAuth";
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
      let active = true;
      let unwatch;
      stopAccess = () => {
        active = false;
        unwatch?.();
      };
      function deny(message) {
        if (!active || auth.currentUser?.uid !== user.uid) return;
        clearTimeout(verificationTimer);
        stopAccess();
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
      const unavailable = () =>
        deny("Could not verify administrator access. Please try again.");
      void import("../lib/firebase")
        .then(({ watchAdmin }) => {
          if (!active || auth.currentUser?.uid !== user.uid) return;
          unwatch = watchAdmin(
            user.uid,
            (snapshot) => {
              if (!active || auth.currentUser?.uid !== user.uid) return;
              if (
                snapshot.metadata.fromCache ||
                snapshot.metadata.hasPendingWrites
              )
                return;
              if (snapshot.data()?.enabled !== true) {
                deny("This account does not have administrator access.");
                return;
              }
              clearTimeout(verificationTimer);
              setCurrentUser(user);
              setAuthLoading(false);
            },
            unavailable,
          );
        })
        .catch(unavailable);
    });
    return () => {
      unsubscribe();
      clearTimeout(verificationTimer);
      stopAccess?.();
      clearPrivateData();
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
