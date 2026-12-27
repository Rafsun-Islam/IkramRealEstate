import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiCheck, FiExternalLink } from "react-icons/fi";
import { useContent, contentKey, publishContent } from "../../lib/useWebsite";
import {
  officeFields,
  faqFields,
  statFields,
  validateContent,
} from "../../data/content";
import { getProjectCatalog } from "../../services/projectService";
import "./AdminContent.css";

export default function AdminContent() {
  const query = useContent();
  return (
    <div className="admin-content website-editor">
      <div className="admin-page-header admin-page-header--row">
        <div>
          <h1>Website Content</h1>
          <p>Manage the information visitors see across your website.</p>
        </div>
        <a href="/" target="_blank" rel="noreferrer">
          View website <FiExternalLink />
        </a>
      </div>
      {query.data ? (
        <Editor saved={query.data} />
      ) : query.isError ? (
        <p role="alert">
          Unable to load content.{" "}
          <button onClick={() => query.refetch()}>Try again</button>
        </p>
      ) : (
        <p role="status">Loading website content…</p>
      )}
    </div>
  );
}
function Editor({ saved }) {
  const client = useQueryClient();
  const catalog = useQuery({
    queryKey: ["project-catalog"],
    queryFn: getProjectCatalog,
    staleTime: 0,
  });
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const { content, version } = draft ?? saved;
  useEffect(() => {
    if (!draft) return;
    function warn(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);
  function update(key, value) {
    setNotice(null);
    setDraft({ version, content: { ...content, [key]: value } });
  }
  async function publish(event) {
    event.preventDefault();
    if (!draft || saving) return;
    const checked = validateContent(content);
    if (checked.error) {
      setNotice({ error: checked.error });
      return;
    }
    setSaving(true);
    try {
      const result = await publishContent(checked.content, version);
      await client.cancelQueries({ queryKey: contentKey });
      client.setQueryData(contentKey, result);
      setDraft(null);
      setNotice({ success: "Changes published." });
    } catch (error) {
      setNotice({ error: error.message || "Unable to publish. Try again." });
      void client.invalidateQueries({ queryKey: contentKey });
    } finally {
      setSaving(false);
    }
  }
  function field([key, label, maxLength]) {
    const props = {
      name: key,
      maxLength,
      required: true,
      value: content[key],
      onChange: (event) => update(key, event.target.value),
    };
    return (
      <label key={key}>
        {label}
        {key.startsWith("answer") ? (
          <textarea
            {...props}
            rows={4}
            onChange={(e) =>
              update(key, e.target.value.replace(/[\r\n]+/g, " "))
            }
          />
        ) : (
          <input
            {...props}
            type={
              key === "email"
                ? "email"
                : ["facebook", "mapEmbedUrl"].includes(key)
                  ? "url"
                  : ["phone", "whatsapp"].includes(key)
                    ? "tel"
                    : "text"
            }
          />
        )}
      </label>
    );
  }
  return (
    <form onSubmit={publish}>
      <fieldset disabled={saving}>
        <section>
          <h2>Office & contact</h2>
          <p>
            Use a country code for international numbers. For the map, copy the
            URL inside the Google Maps embed code.
          </p>
          <div className="editor-fields">
            {officeFields.slice(0, 6).map(field)}
          </div>
          <div className="editor-fields thirds">
            {officeFields.slice(6).map(field)}
          </div>
        </section>
        <section>
          <h2>Featured projects</h2>
          <p>
            Choose the order on the homepage. Automatic positions use the newest
            remaining projects.
          </p>
          {catalog.isError && (
            <p role="alert">
              Projects unavailable.{" "}
              <button type="button" onClick={() => catalog.refetch()}>
                Retry
              </button>
            </p>
          )}
          <div className="editor-fields thirds">
            {content.featured.map((id, i) => (
              <label key={i}>
                Position {i + 1}
                <select
                  name={"featured" + i}
                  disabled={!catalog.data}
                  value={id}
                  onChange={(e) =>
                    update(
                      "featured",
                      content.featured.map((v, j) =>
                        i === j ? e.target.value : v,
                      ),
                    )
                  }
                >
                  <option value="">Automatic</option>
                  {id && !catalog.data?.some((p) => p.id === id) && (
                    <option value={id} disabled>
                      {catalog.data ? "Removed — choose another" : "Loading…"}
                    </option>
                  )}
                  {catalog.data?.map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      disabled={id !== p.id && content.featured.includes(p.id)}
                    >
                      {p.title}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>
        <section>
          <h2>Company figures</h2>
          <p>These figures appear on Home and About.</p>
          <div className="editor-fields thirds">{statFields.map(field)}</div>
        </section>
        <section>
          <h2>Property questions</h2>
          <p>Update the four questions and answers on the homepage.</p>
          {faqFields.map((pair, i) => (
            <div className="editor-pair" key={i}>
              {pair.map(field)}
            </div>
          ))}
        </section>
      </fieldset>
      <div className="editor-actions">
        <span role={notice?.error ? "alert" : "status"}>
          {notice?.error ||
            notice?.success ||
            (draft ? "Unpublished changes" : "Up to date")}
        </span>
        {draft && (
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setDraft(null);
              setNotice(null);
            }}
          >
            Discard
          </button>
        )}
        <button className="admin-primary-action" disabled={!draft || saving}>
          <FiCheck />
          {saving ? "Publishing…" : "Publish changes"}
        </button>
      </div>
    </form>
  );
}
