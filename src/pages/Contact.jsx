import { queryClient } from "../lib/queryClient";
import { limits, prepareEnquiry } from "../utils/enquiry";
import { firebaseReady } from "../lib/clientConfig";
import { useSearchParams } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useEffect, useState } from "react";
import {
  FaClock,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhoneAlt,
  FaWhatsapp,
} from "react-icons/fa";

import { useWebsite } from "../lib/useWebsite";
import { createContactMessage } from "../services/submitEnquiry";
import { lounge as contactHeroImage } from "../data/siteImages";
import "./Contact.css";
import SEO from "../components/SEO";
const initialFormData = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const Contact = () => {
  const siteData = useWebsite();
  const [params] = useSearchParams();
  const [formData, setFormData] = useState(() => ({
    ...initialFormData,
    subject: (params.get("project") || "").slice(0, limits.subject),
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!isSubmitting) return;
    const timer = setTimeout(() => setWaiting(true), 10000);
    return () => clearTimeout(timer);
  }, [isSubmitting]);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });

  const contactCards = [
    {
      icon: <FaPhoneAlt />,
      title: "Call Us",
      details: [siteData.contact.phone],
      link: siteData.contact.phoneHref,
      linkText: "Call now",
    },
    {
      icon: <FaEnvelope />,
      title: "Email Us",
      details: [siteData.contact.email],
      link: `mailto:${siteData.contact.email}`,
      linkText: "Send email",
    },
    {
      icon: <FaWhatsapp />,
      title: "WhatsApp",
      details: ["Chat with our property team"],
      link: siteData.contact.whatsappHref,
      linkText: "Start chat",
      isExternal: true,
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Visit Office",
      details: [siteData.contact.address],
      link: null,
      linkText: "",
    },
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (submitStatus.message) {
      setSubmitStatus({ type: "", message: "" });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !firebaseReady) return;
    if (!navigator.onLine) {
      setSubmitStatus({
        type: "error",
        message: "You are offline. Reconnect before sending your enquiry.",
      });
      return;
    }
    const result = prepareEnquiry(formData);
    if (result.error) {
      setSubmitStatus({ type: "error", message: result.error });
      return;
    }
    setWaiting(false);
    setIsSubmitting(true);
    setSubmitStatus({ type: "", message: "" });

    try {
      const error = await createContactMessage(
        result.data,
        event.currentTarget.elements.website.value,
      );
      if (error) {
        setSubmitStatus({ type: "error", message: error });
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ["admin-messages"] });

      setSubmitStatus({
        type: "success",
        message:
          "Thank you! Your message has been received. Our team will contact you soon.",
      });

      setFormData(initialFormData);
    } catch (error) {
      setSubmitStatus({
        type: "error",
        message:
          error.name === "TimeoutError" || !navigator.onLine
            ? "We couldn’t confirm delivery. Your details are still here. Check your connection and try again or call us."
            : "Sorry, your message could not be sent right now. Please try again or call us directly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO path="/contact" website={siteData} />
      <div className="property-page contact-page">
        <PageHero
          image={contactHeroImage}
          label="Barisal office"
          title="Contact"
          accent="us"
        >
          Ask about availability, request a floor plan or arrange a site visit
          with our team.
        </PageHero>

        <section className="section contact-section">
          <div className="container contact-grid">
            <div className="contact-form-card">
              <span className="eyebrow">Property enquiry</span>

              <h2>Send a message</h2>

              <p>
                Include the project name or your preferred location. Fields
                marked * are required.
              </p>

              <form className="contact-form" onSubmit={handleSubmit}>
                <label hidden aria-hidden="true">
                  Leave blank
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Full Name *</label>
                    <input
                      id="name"
                      maxLength={limits.name}
                      autoComplete="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number *</label>
                    <input
                      id="phone"
                      maxLength={limits.phone}
                      autoComplete="tel"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+880 1XXX-XXXXXX"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      maxLength={limits.email}
                      autoComplete="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject">Subject</label>
                    <input
                      id="subject"
                      maxLength={limits.subject}
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Project inquiry"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    maxLength={limits.message}
                    name="message"
                    rows="6"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your property requirements..."
                    required
                  />
                </div>

                {waiting && isSubmitting && (
                  <p role="status">
                    Waiting for confirmation. Check your connection and keep
                    this page open. For urgent enquiries, please call us.
                  </p>
                )}
                {!firebaseReady && (
                  <p role="status">
                    Online enquiries are unavailable. Please call us or use
                    WhatsApp.
                  </p>
                )}
                {submitStatus.message && (
                  <div
                    role="status"
                    className={`submit-message ${submitStatus.type}`}
                  >
                    {submitStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  className="submit-button"
                  disabled={isSubmitting || !firebaseReady}
                >
                  {isSubmitting ? (
                    <span>Sending...</span>
                  ) : (
                    <>
                      <FaPaperPlane aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <aside className="contact-sidebar">
              <div className="contact-info-panel">
                <span className="eyebrow">Contact details</span>

                <h2>Barisal office</h2>

                <div className="contact-info-list">
                  {contactCards.map((card) => (
                    <article className="contact-info-card" key={card.title}>
                      <div className="contact-info-card__icon">{card.icon}</div>

                      <div>
                        <h3>{card.title}</h3>

                        {card.details.map((detail) => (
                          <p key={detail}>{detail}</p>
                        ))}

                        {card.link && (
                          <a
                            href={card.link}
                            target={card.isExternal ? "_blank" : undefined}
                            rel={card.isExternal ? "noreferrer" : undefined}
                          >
                            {card.linkText}
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="contact-hours-card">
                <div>
                  <FaClock aria-hidden="true" />
                </div>

                <h3>Office Hours</h3>

                <p>{siteData.contact.officeDays}</p>
                <strong>{siteData.contact.officeHours}</strong>

                <span>{siteData.contact.officeClosed}: Closed</span>
              </div>
            </aside>
            <div className="contact-map-card contact-map-card--embed">
              <div className="contact-map-card__header">
                <FaMapMarkerAlt aria-hidden="true" />

                <div>
                  <h3>Office Location</h3>
                  <p>{siteData.contact.address}</p>
                </div>
              </div>

              <iframe
                title="Ikram Real Estate office location"
                src={siteData.contact.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Contact;
