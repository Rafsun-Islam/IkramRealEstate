import { useId, useRef, useState, useEffect, useLayoutEffect } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import "./FeaturedSelect.css";

export default function FeaturedSelect({
  position,
  value,
  projects,
  selected,
  onChange,
}) {
  const id = useId();
  const root = useRef(null);
  const menu = useRef(null);
  const search = useRef({ text: "", time: 0 });
  const [active, setActive] = useState(null);
  const open = active !== null;
  const options = [{ id: "", title: "Automatic" }, ...(projects ?? [])];
  const current = options.findIndex((item) => item.id === value);
  const disabled = (item) =>
    item.id && item.id !== value && selected.includes(item.id);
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
      if (!root.current?.contains(e.target)) close();
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const list = menu.current;
    function fit() {
      const { top, bottom } = root.current.getBoundingClientRect();
      const above = top - 88;
      const below = window.innerHeight - bottom - 110;
      const flip = below < Math.min(list.scrollHeight, 268) && above > below;
      list.classList.toggle("above", flip);
      list.style.maxHeight =
        Math.max(96, Math.min(268, flip ? above : below)) + "px";
    }
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [open]);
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
    <div className="featured-field" ref={root}>
      <label id={id + "-label"} htmlFor={id}>
        Position {position}
      </label>
      <button
        type="button"
        id={id}
        className="featured-trigger"
        role="combobox"
        aria-expanded={open}
        aria-labelledby={id + "-label"}
        aria-controls={open ? id + "-list" : undefined}
        aria-activedescendant={open ? id + "-" + active : undefined}
        disabled={!projects}
        onBlur={close}
        onClick={(e) => {
          e.currentTarget.focus();
          if (open) close();
          else setActive(Math.max(current, 0));
        }}
        onKeyDown={keyDown}
      >
        <span>
          {options[current]?.title ??
            (projects ? "Removed — choose another" : "Loading…")}
        </span>
        <FiChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menu}
          className="featured-menu"
          role="listbox"
          id={id + "-list"}
          aria-labelledby={id + "-label"}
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
        </div>
      )}
    </div>
  );
}
