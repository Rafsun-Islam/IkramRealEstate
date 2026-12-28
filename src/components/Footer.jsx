import { Link } from "react-router-dom";
import { FiArrowUp, FiArrowUpRight, FiMail, FiPhone } from "react-icons/fi";
import { FaFacebook, FaWhatsapp } from "react-icons/fa";
import { useWebsite } from "../lib/useWebsite";
import logo from "../assets/images/logo.png";
import "./Footer.css";

import Facade from "./Facade";

export default function Footer() {
  const siteData = useWebsite();
  const { contact, name, navLinks, social, shortName } = siteData;
  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Link className="site-footer__logo" to="/" aria-label={name}>
            <img loading="lazy" src={logo} alt="" width="72" height="62" />
            <span>
              {shortName}
              <small>Real Estate</small>
            </span>
          </Link>
          <Facade className="site-footer__facade" />
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="site-footer__office">
          <h2>Our office</h2>
          <p>{contact.address}</p>
          <p>
            {contact.officeDays}
            <br />
            {contact.officeHours}
          </p>
          <Link to="/contact">
            Contact us <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div>
          <h2>Get in touch</h2>
          <address>
            <a className="site-footer__phone" href={contact.phoneHref}>
              <FiPhone aria-hidden="true" />
              {contact.phone}
            </a>
            <a href={contact.emailHref}>
              <FiMail aria-hidden="true" />
              {contact.email}
            </a>
            <div className="site-footer__social">
              <a href={social.facebook} target="_blank" rel="noreferrer">
                <FaFacebook aria-hidden="true" />
                Facebook
              </a>
              <a href={contact.whatsappHref} target="_blank" rel="noreferrer">
                <FaWhatsapp aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </address>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>
          © {new Date().getFullYear()} {name}. All rights reserved.
        </span>
        <button
          type="button"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "instant"
                : "smooth",
            })
          }
        >
          Back to top <FiArrowUp aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
