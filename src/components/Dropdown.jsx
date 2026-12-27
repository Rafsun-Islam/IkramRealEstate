import { useId, useRef, useState, useEffect, useLayoutEffect } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import { createPortal } from "react-dom";
import "./Dropdown.css";

export default function Dropdown({
  id: customId,
  label,
  value,
  options,
  onChange,
  unavailable = false,
  fallback,
  children,
}) {
  const autoId = useId();
  const id = customId ?? autoId;
  const root = useRef(null);
  const menu = useRef(null);
  const search = useRef({ text: "", time: 0 });
  const [active, setActive] = useState(null);
  const open = active !== null;
  const current = options.findIndex((item) => item.id === value);
  const disabled = (item) => item.disabled;
  function close() {
    setActive(null);
    search.current.text = "";
  }
  function choose(item) {
    if (!item || disabled(item)) return;
    if (item.id !== value) onChange(item.id);
    close();
  }
  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (
        !root.current?.contains(e.target) &&
        !menu.current?.contains(e.target)
      )
        close();
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const list = menu.current;
    function fit() {
      const { top, bottom, left, width } = root.current.getBoundingClientRect();
      const margin = children ? 13 : 6;
      const above = top - margin - 82;
      const below = window.innerHeight - bottom - margin - 12;
      const flip = below < Math.min(list.scrollHeight, 268) && above > below;
      const size = Math.min(window.innerWidth - 24, Math.max(width, 210));
      Object.assign(list.style, {
        width: size + "px",
        left:
          Math.max(12, Math.min(left, window.innerWidth - size - 12)) + "px",
        top: flip ? "auto" : bottom + margin + "px",
        bottom: flip ? window.innerHeight - top + margin + "px" : "auto",
        maxHeight: Math.max(84, Math.min(268, flip ? above : below)) + "px",
      });
    }
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", fit, true);
    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", fit, true);
    };
  }, [open, options.length, children]);
  useLayoutEffect(() => {
    if (open)
      menu.current.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);
  function keyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    if (key === "Tab") {
      close();
      return;
    }
    if (key === "Escape" && open) {
      e.preventDefault();
      close();
      return;
    }
    if (["Enter", " "].includes(key)) {
      e.preventDefault();
      if (open) choose(options[active]);
      else setActive(Math.max(current, 0));
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      e.preventDefault();
      const step = key === "ArrowUp" || key === "End" ? -1 : 1;
      let i =
        key === "Home"
          ? 0
          : key === "End"
            ? options.length - 1
            : (active ?? current) + step;
      while (options[i] && disabled(options[i])) i += step;
      setActive(options[i] ? i : (active ?? Math.max(current, 0)));
    } else if (key.length === 1) {
      e.preventDefault();
      const now = Date.now();
      const text =
        (now - search.current.time < 600 ? search.current.text : "") +
        key.toLowerCase();
      search.current = { time: now, text };
      const match = options.findIndex(
        (item) => !disabled(item) && item.title.toLowerCase().startsWith(text),
      );
      if (match >= 0) setActive(match);
    }
  }
  return (
    <>
      <button
        ref={root}
        type="button"
        id={id}
        className="dropdown-trigger"
        role="combobox"
        aria-expanded={open}
        aria-label={label}
        aria-controls={open ? id + "-list" : undefined}
        aria-activedescendant={open ? id + "-" + active : undefined}
        disabled={unavailable}
        onBlur={close}
        onClick={(e) => {
          e.currentTarget.focus();
          if (open) close();
          else setActive(Math.max(current, 0));
        }}
        onKeyDown={keyDown}
      >
        {children}
        <span className="dropdown-value">
          {options[current]?.title ?? fallback}
        </span>
        <FiChevronDown aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            className="dropdown-menu"
            role="listbox"
            id={id + "-list"}
            aria-label={label}
            onMouseDown={(e) => e.preventDefault()}
          >
            {options.map((item, i) => (
              <div
                key={item.id}
                role="option"
                id={id + "-" + i}
                aria-selected={item.id === value}
                aria-disabled={!!disabled(item)}
                className={active === i ? "highlighted" : ""}
                onMouseMove={() => {
                  if (!disabled(item)) setActive(i);
                }}
                onClick={() => choose(item)}
              >
                <span>{item.title}</span>
                {item.id === value && <FiCheck aria-hidden="true" />}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
