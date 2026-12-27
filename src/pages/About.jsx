import PageHero from "../components/PageHero";
import {
  FaAward,
  FaCheckCircle,
  FaHandshake,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaUsers,
} from "react-icons/fa";

import { office as companyImage } from "../data/siteImages";
import { hero2 as aboutHeroImage } from "../data/siteImages";
import "./About.css";
import SEO from "../components/SEO";
import { useWebsite } from "../lib/useWebsite";
import { Link } from "react-router-dom";

const values = [
  {
    icon: <FaShieldAlt />,
    title: "Verified Property Guidance",
    description:
      "We help clients understand project details clearly before making important property decisions.",
  },
  {
    icon: <FaHandshake />,
    title: "Transparent Communication",
    description:
      "Our team keeps every step simple, honest, and professional from inquiry to handover.",
  },
  {
    icon: <FaAward />,
    title: "Quality-Focused Work",
    description:
      "We focus on reliable construction, practical planning, and long-term client satisfaction.",
  },
];

const trustPoints = [
  "BDA Approved Projects",
  "Prime Locations in Barisal",
  "Quality Construction Standards",
  "Transparent Business Practices",
  "On-Time Project Delivery",
  "After-Sales Support",
];

const About = () => {
  const siteData = useWebsite();
  return (
    <>
      <SEO
        title="About Us"
        description="Learn about Ikram Real Estate, our trusted property guidance, client-first service, and reliable residential and commercial real estate support."
        path="/about"
      />
      <div className="property-page about-page">
        <PageHero
          image={aboutHeroImage}
          label="About us"
          title="Ikram"
          accent="Real Estate"
        >
          We develop homes and commercial spaces in Barisal and help buyers plan
          each step from the first visit to handover.
        </PageHero>

        <section className="section about-intro">
          <div className="container about-intro__grid">
            <figure className="about-intro__visual">
              <div className="about-intro__image">
                <img
                  {...companyImage}
                  alt="Ikram Real Estate company office"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <figcaption>
                Ikram Real Estate corporate office, Barisal
              </figcaption>
            </figure>

            <div className="about-intro__content">
              <span className="eyebrow">Our Story</span>

              <h2 className="section-title">Our roots in Barisal</h2>

              <p>
                Ikram Real Estate began in Barisal in 2010. Today, we work with
                families looking for an apartment and businesses choosing a new
                location.
              </p>
              <p>
                At our Barisal office, you can review floor plans, discuss
                prices and arrange visits to the properties on your shortlist.
              </p>

              <div className="about-intro__highlights">
                <article>
                  <FaMapMarkerAlt aria-hidden="true" />
                  <div>
                    <h3>Location Value</h3>
                    <p>We focus on practical and high-demand areas.</p>
                  </div>
                </article>

                <article>
                  <FaUsers aria-hidden="true" />
                  <div>
                    <h3>Client First</h3>
                    <p>
                      We guide every client with clarity and professionalism.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="section about-values">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Our Mission</span>

              <h2 className="section-title">How we work</h2>

              <p className="section-description">
                We aim to deliver residential and commercial properties that
                provide practical value, dependable quality, and a smooth client
                experience.
              </p>
            </div>

            <div className="about-values__grid">
              {values.map((value) => (
                <article className="about-value-card" key={value.title}>
                  <div className="about-value-card__icon">{value.icon}</div>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section about-trust">
          <div className="container about-trust__grid">
            <div className="about-trust__content">
              <span className="eyebrow">Why Choose Us</span>

              <h2 className="section-title">From enquiry to handover</h2>

              <p>
                Our team can walk you through project documents, construction
                progress and the handover process.
              </p>
              <Link className="btn btn-primary" to="/contact">
                Contact our team <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="about-trust__list">
              {trustPoints.map((point) => (
                <div className="about-trust__item" key={point}>
                  <FaCheckCircle aria-hidden="true" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="about-stats">
          <div className="container about-stats__grid">
            {siteData.stats.map((stat) => (
              <div className="about-stat-card" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

export default About;
