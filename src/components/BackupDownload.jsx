import { useState } from "react";
import { FiDownload } from "react-icons/fi";
import { auth } from "../lib/adminAuth";

export default function BackupDownload() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [includeMessages, setIncludeMessages] = useState(false);

  async function download() {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const user = auth.currentUser;
      if (!user) return setNotice("Sign in again to download a backup.");
      const token = await user.getIdToken();
      const response = await fetch("/api/backup", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ includeMessages }),
        signal: AbortSignal.timeout(45000),
      });
      const data = await response.json();
      if (!response.ok) return setNotice(data.error || "Backup unavailable.");
      if (
        auth.currentUser !== user ||
        data.format !== "ikram-v1" ||
        !Array.isArray(data.records)
      )
        throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      link.download =
        "ikram-backup-" + data.createdAt.replace(/[:.]/g, "-") + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      setNotice("Download started. Keep the JSON file in a private location.");
    } catch {
      setNotice(
        "Couldn’t download the backup. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="dashboard-backup">
      <div>
        <h2>Website backup</h2>
        <p>
          Save projects, gallery links and website settings as JSON. Image files
          stay in Cloudinary.
        </p>
        <label>
          <input
            type="checkbox"
            disabled={busy}
            checked={includeMessages}
            onChange={(e) => {
              setIncludeMessages(e.target.checked);
              setNotice("");
            }}
          />
          Include enquiries and private contact details
        </label>
        {notice && <p role="status">{notice}</p>}
      </div>
      <button
        className="admin-primary-action"
        type="button"
        disabled={busy}
        onClick={download}
      >
        <FiDownload aria-hidden="true" />
        {busy ? "Preparing…" : "Download backup"}
      </button>
    </section>
  );
}
