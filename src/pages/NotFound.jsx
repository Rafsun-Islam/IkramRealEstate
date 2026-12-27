import { Link } from "react-router-dom";
import { FaArrowRight, FaHome, FaPhoneAlt } from "react-icons/fa";

import SEO from "../components/SEO";
import { hero4 as notFoundImage } from "../data/siteImages";
import "./NotFound.css";

const NotFound = () => {
  return (
    <>
      <SEO
        title="Page Not Found"
        description="The page you are looking for could not be found on Ikram Real Estate."
        path="/404"
        noindex
      />

      <section className="property-page not-found-page">
        <div className="not-found-page__media">
          <img
            {...notFoundImage}
            alt="Ikram Real Estate property background"
            fetchPriority="high"
            decoding="async"
          />
        </div>

        <div className="not-found-page__overlay" />

        <div className="container not-found-page__inner">
          <div className="not-found-page__card">
            <span className="not-found-page__eyebrow">404 Error</span>

            <h1>
              Page <em>not found</em>
            </h1>

            <p>
              The link may be out of date. Browse our current projects or return
              to the homepage.
            </p>

            <div className="not-found-page__actions">
              <Link to="/" className="btn btn-primary">
                <FaHome aria-hidden="true" />
                Back to Home
              </Link>

              <Link to="/projects" className="not-found-page__button">
                View Projects
                <FaArrowRight aria-hidden="true" />
              </Link>
            </div>

            <div className="not-found-page__help">
              <FaPhoneAlt aria-hidden="true" />
              <span>Need help finding a property?</span>
              <Link to="/contact">Contact our team</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default NotFound;
