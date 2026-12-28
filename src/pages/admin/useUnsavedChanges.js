import { useLayoutEffect } from "react";
import { useOutletContext } from "react-router-dom";

export function useUnsavedChanges(dirty, saving) {
  const { editsRef, setPending } = useOutletContext();
  useLayoutEffect(() => {
    if (!dirty && !saving) return;
    editsRef.current = saving ? "saving" : "dirty";
    function warn(event) {
      if (!editsRef.current) return;
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      editsRef.current = null;
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty, saving, editsRef]);
  return {
    saved: () => {
      editsRef.current = null;
    },
    discard: (run) => setPending({ label: "Discard changes", run }),
  };
}
