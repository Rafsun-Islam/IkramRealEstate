import Facade from "./Facade";
import { useEffect, useLayoutEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { FiPhone } from "react-icons/fi";
import { useWebsite } from "../lib/useWebsite";
import logo from "../assets/images/logo.png";
import "./Navbar.css";

const Navbar = () => {
  const siteData = useWebsite();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const closeMenu = () => setIsOpen(false);
  const toggleMenu = () => setIsOpen((current) => !current);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    // Reserve space only for scrollbars that already occupy layout width.
    if (window.innerWidth > root.clientWidth)
      root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") {
        closeMenu();
        document.querySelector(".site-header__toggle")?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 901px)");
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("keydown", onKey);
    const background = document.querySelectorAll(".app > main, .app > footer");
    background.forEach((el) => (el.inert = true));

    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", onKey);
      background.forEach((el) => (el.inert = false));
    };
  }, [isOpen]);

  return (
    <header className={`site-header ${isScrolled ? "is-scrolled" : ""}`}>
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" onClick={closeMenu}>
          <img src={logo} width="56" height="52" alt="" />
          <span>
            Ikram<small>Real Estate</small>
          </span>
        </Link>

        <button
          type="button"
          className="site-header__toggle"
          onClick={toggleMenu}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="3" x2="21" y1="6" y2="6" />
            <line x1="3" x2="21" y1="12" y2="12" />
            <line x1="3" x2="21" y1="18" y2="18" />
          </svg>
        </button>

        <nav
          id="primary-navigation"
          className={`site-header__nav ${isOpen ? "is-open" : ""}`}
          aria-label="Primary navigation"
        >
          <ul>
            {siteData.navLinks.map((link) => (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    isActive
                      ? "site-header__link is-active"
                      : "site-header__link"
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <a
            href={siteData.contact.phoneHref}
            className="site-header__cta"
            onClick={closeMenu}
            title={siteData.contact.phone}
          >
            <FiPhone aria-hidden="true" /> Call Now
          </a>
          <Facade className="site-header__facade" />
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
