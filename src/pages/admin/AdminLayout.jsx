import { createElement, useEffect, useRef } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  FiGrid,
  FiHome,
  FiImage,
  FiInbox,
  FiEdit3,
  FiLogOut,
  FiMenu,
  FiX,
  FiArrowUpRight,
} from "react-icons/fi";
import { useAuth } from "../../context/useAuth";
import logo from "../../assets/images/logo.png";
import "./AdminLayout.css";

const links = [
  ["Dashboard", "/admin/dashboard", FiGrid],
  ["Projects", "/admin/projects", FiHome],
  ["Gallery", "/admin/gallery", FiImage],
  ["Messages", "/admin/messages", FiInbox],
  ["Website Content", "/admin/content", FiEdit3],
];

function Sidebar({ onClose, onLogout }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <img src={logo} width="46" height="40" alt="" />
        <div>
          IKRAM<small>REAL ESTATE</small>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close admin menu">
            <FiX />
          </button>
        )}
      </div>
      <nav aria-label="Admin navigation">
        {links.map(([name, path, Icon]) => (
          <NavLink
            key={path}
            onClick={onClose}
            to={path}
            className={({ isActive }) =>
              "admin-sidebar__link" + (isActive ? " is-active" : "")
            }
          >
            {createElement(Icon, { "aria-hidden": true })}
            {name}
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__bottom">
        <NavLink to="/" className="admin-sidebar__link" onClick={onClose}>
          <FiArrowUpRight />
          View website
        </NavLink>
        <button className="admin-sidebar__link" onClick={onLogout}>
          <FiLogOut />
          Sign out
        </button>
      </div>
    </aside>
  );
}
export default function AdminLayout() {
  const { currentUser, logout } = useAuth();
  const drawer = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const title =
    links.find(([, path]) => pathname.startsWith(path))?.[0] || "Dashboard";
  const close = () => drawer.current?.close();
  const signOut = async () => {
    close();
    await logout();
    navigate("/admin/login", { replace: true });
  };
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 961px)");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);
  return (
    <div className="admin-layout">
      <Sidebar onLogout={signOut} />
      <dialog
        className="admin-drawer"
        ref={drawer}
        aria-label="Admin navigation"
        onClick={(e) => {
          if (e.target === drawer.current) close();
        }}
      >
        <Sidebar onLogout={signOut} onClose={close} />
      </dialog>
      <section className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-header__toggle"
            onClick={() => drawer.current.showModal()}
            aria-haspopup="dialog"
            aria-label="Open admin menu"
          >
            <FiMenu />
          </button>
          <div className="admin-path">
            <span>Admin</span>
            <b aria-hidden="true">/</b>
            {title}
          </div>
          <div className="admin-account">
            <span title={currentUser?.email}>
              {currentUser?.email || "Administrator"}
            </span>
            <b aria-hidden="true">
              {currentUser?.email?.charAt(0).toUpperCase() || "A"}
            </b>
          </div>
        </header>
        <Outlet />
      </section>
    </div>
  );
}
