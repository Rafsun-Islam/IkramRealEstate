import Facade from "./Facade";
import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { FiMenu, FiX, FiPhone } from "react-icons/fi";
import { siteData } from "../data/siteData";
import logo from "../assets/images/logo.png";
import "./Navbar.css";

const Navbar = () => {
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

  useEffect(() => {
    if (!isOpen) return;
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
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", onKey);
      background.forEach((el) => (el.inert = false));
      document.body.style.overflow = overflow;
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
          {isOpen ? <FiX /> : <FiMenu />}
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
