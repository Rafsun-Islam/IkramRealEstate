import { useEffect, useRef, useState, createElement } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiMapPin,
  FiChevronDown,
  FiPhone,
  FiPause,
  FiPlay,
  FiSearch,
  FiPlus,
  FiHome,
  FiLayers,
  FiX,
} from "react-icons/fi";
import SEO from "../components/SEO";
import { createLocalBusinessSchema } from "../utils/seoSchemas";
import { heroSlides } from "../data/heroData";
import { siteData } from "../data/siteData";
import {
  getFeaturedProjects,
  getProjectCatalog,
} from "../services/projectService";
import {
  twilight,
  daylight,
  exterior,
  keys,
  office,
  lounge,
  model,
} from "../data/siteImages";
import PropertyImage from "../components/PropertyImage";
import { CardSkeletons } from "../components/Loading";
import "./Home.css";

const slides = [
  {
    image: twilight,
    alt: "Concept rendering of a bronze and stone apartment building at sunset",
  },
  {
    image: daylight,
    alt: "Architectural concept of a sunlit apartment building with rooftop gardens",
  },
  { image: exterior, alt: "Apartment exterior concept at dusk" },
  ...heroSlides,
];

const slideDelay = 6000;

function Hero() {
  const hero = useRef(null);
  const [visible, setVisible] = useState(true);
  const [{ slide, previous, ready, frame }, setScene] = useState({
    slide: 0,
    previous: null,
    ready: false,
    frame: 0,
    failures: 0,
  });
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  function move(step) {
    setScene(({ slide, previous, ready, frame }) => ({
      previous: ready ? { slide, frame } : previous,
      ready: false,
      frame: frame + 1,
      failures: 0,
      slide: (slide + step + slides.length) % slides.length,
    }));
  }
  useEffect(() => {
    let onScreen = true;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(hero.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (paused || !visible || !ready) return;
    const preload = window.setTimeout(() => {
      if (navigator.connection?.saveData) return;
      const next = new Image();
      const image = slides[(slide + 1) % slides.length].image;
      next.fetchPriority = "low";
      next.sizes = image.sizes;
      next.srcset = image.srcSet;
      next.src = image.src;
    }, slideDelay / 2);
    const timer = window.setTimeout(() => move(1), slideDelay);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(preload);
    };
  }, [paused, slide, visible, ready]);
  return (
    <section className="estate-hero" aria-label="Property showcase" ref={hero}>
      {previous !== null && (
        <img
          key={previous.frame}
          className="estate-scene"
          {...slides[previous.slide].image}
          alt=""
        />
      )}
      <img
        key={frame}
        className={
          previous === null || !ready
            ? "estate-scene"
            : "estate-scene scene-enter"
        }
        {...slides[slide].image}
        style={{ opacity: ready ? 1 : 0 }}
        onLoad={(event) => {
          hero.current?.style.setProperty(
            "--scene",
            'url("' + event.currentTarget.currentSrc + '")',
          );
          setScene((current) =>
            current.frame === frame
              ? { ...current, ready: true, failures: 0 }
              : current,
          );
        }}
        onError={() =>
          setScene((current) => {
            if (
              current.frame !== frame ||
              current.failures >= slides.length - 1
            )
              return current;
            const next = (slide + 1) % slides.length;
            if (current.previous?.slide === next)
              return {
                ...current.previous,
                ready: true,
                previous: null,
                failures: 0,
              };
            return {
              ...current,
              slide: next,
              frame: frame + 1,
              ready: false,
              failures: current.failures + 1,
            };
          })
        }
        alt={slides[slide].alt}
        fetchPriority="high"
      />
      <div className="estate-wrap">
        <div className="estate-label">Barisal, Bangladesh</div>
        <h1>
          Homes &amp;
          <br />
          <em>workspaces.</em>
        </h1>
        <p>
          Compare apartments and commercial properties by location, floor area
          and price. Schedule a visit with our Barisal team.
        </p>
        <div className="hero-links">
          <Link to="/projects">
            Explore projects <FiArrowRight />
          </Link>
          <Link to="/contact">
            Schedule a visit <FiArrowUpRight />
          </Link>
        </div>
      </div>
      <div className="estate-controls">
        <span aria-live={paused ? "polite" : "off"}>
          {String(slide + 1).padStart(2, "0")}{" "}
          <i
            style={{ "--progress": ((slide + 1) / slides.length) * 100 + "%" }}
          />{" "}
          {String(slides.length).padStart(2, "0")}
        </span>
        <button
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <FiPlay /> : <FiPause />}
        </button>
        <button aria-label="Previous image" onClick={() => move(-1)}>
          <FiArrowLeft />
        </button>
        <button aria-label="Next image" onClick={() => move(1)}>
          <FiArrowRight />
        </button>
      </div>
    </section>
  );
}

const fields = [
  ["location", "Location", "All locations", FiMapPin],
  ["type", "Property type", "All types", FiHome],
  ["status", "Project status", "Any status", FiLayers],
];

function Portfolio() {
  const [started, setStarted] = useState(false);
  const loadCatalog = () => setStarted(true);
  const featured = useQuery({
    queryKey: ["featured-projects"],
    queryFn: () => getFeaturedProjects(3),
  });
  const catalog = useQuery({
    queryKey: ["project-catalog"],
    queryFn: getProjectCatalog,
    enabled: started,
  });
  const projects = catalog.data ?? featured.data ?? [];

  const [filters, setFilters] = useState(null);
  const [limit, setLimit] = useState(6);
  const results = useRef(null);
  const matches = filters
    ? projects.filter((project) =>
        fields.every(([key]) => !filters[key] || project[key] === filters[key]),
      )
    : projects.slice(0, 3);
  const source = filters ? catalog : featured;
  const pending = source.isPending;
  function search(event) {
    event.preventDefault();
    loadCatalog();
    setFilters(Object.fromEntries(new FormData(event.currentTarget)));
    setLimit(6);
    results.current.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <form
        id="project-finder"
        className="estate-wrap finder"
        onFocus={loadCatalog}
        onPointerDown={loadCatalog}
        onSubmit={search}
        onReset={() => setFilters(null)}
      >
        {fields.map(([key, label, placeholder, Icon]) => (
          <label key={key}>
            {createElement(Icon)}
            <span>{label}</span>
            <select name={key} aria-label={label}>
              <option value="">{placeholder}</option>
              {[...new Set(projects.map((p) => p[key]).filter(Boolean))]
                .sort()
                .map((value) => (
                  <option key={value} value={value}>
                    {value.charAt(0).toUpperCase() + value.slice(1)}
                  </option>
                ))}
            </select>
            <FiChevronDown />
          </label>
        ))}
        <button>
          <FiSearch />
          Search projects
        </button>
      </form>
      <section className="estate-wrap estate-projects" ref={results}>
        <div className="estate-heading">
          <h2 aria-live="polite">
            {!filters
              ? "Featured projects"
              : pending
                ? "Searching…"
                : source.isError
                  ? "Search unavailable"
                  : matches.length +
                    " project" +
                    (matches.length === 1 ? "" : "s") +
                    " found"}
          </h2>
          {filters ? (
            <button form="project-finder" type="reset">
              Clear filters <FiX />
            </button>
          ) : (
            <Link to="/projects">
              View all projects <FiArrowRight />
            </Link>
          )}
        </div>
        {pending && <CardSkeletons home />}
        {source.isError && (
          <p role="alert">
            Listings are unavailable at the moment.{" "}
            <Link to="/contact">Contact our office ↗</Link>
          </p>
        )}
        {!pending && !source.isError && (
          <>
            {!matches.length && (
              <p>
                {filters
                  ? "Try a different location, property type or project status."
                  : "No projects published yet."}
              </p>
            )}
            <div className="estate-grid">
              {matches.slice(0, limit).map((project) => (
                <Listing key={project.id} project={project} />
              ))}
            </div>
            {matches.length > limit && (
              <button
                className="estate-more"
                onClick={() => setLimit(limit + 6)}
              >
                Show more projects
              </button>
            )}
          </>
        )}
      </section>
    </>
  );
}

function Listing({ project }) {
  const image = project.coverImage || project.image || project.images?.[0]?.url;

  return (
    <article className="estate-listing">
      <div>
        <PropertyImage
          src={image}
          alt=""
          sizes="(max-width:760px) 88vw, (min-width:1550px) 440px, 29vw"
        />
        <span className="estate-status">
          {project.statusText || project.status}
        </span>
      </div>
      <h3>{project.title}</h3>
      <p>
        <FiMapPin aria-hidden="true" />
        {project.location}
      </p>
      <dl>
        <div>
          <dt>Type</dt>
          <dd>{project.type || "On request"}</dd>
        </div>
        <div>
          <dt>Area</dt>
          <dd>{project.size || "On request"}</dd>
        </div>
        <div>
          <dt>Price</dt>
          <dd>{project.price || "On request"}</dd>
        </div>
      </dl>
      <Link
        className="listing-cta"
        to={"/projects/" + project.slug}
        aria-label={"View project: " + project.title}
      >
        View project <FiArrowUpRight aria-hidden="true" />
      </Link>
    </article>
  );
}

function Office() {
  const { contact } = siteData;
  return (
    <section className="office" aria-labelledby="office-title">
      <div className="estate-wrap office-layout">
        <div className="office-info">
          <h2 id="office-title">Our Barisal office</h2>
          <p>
            Bring your shortlist to the office. We can review floor plans
            together and arrange visits to the properties you’d like to see.
          </p>
          <dl>
            <div>
              <dt>{contact.officeDays}</dt>
              <dd>{contact.officeHours}</dd>
            </div>
            <div>
              <dt>{contact.officeClosed}</dt>
              <dd>Closed</dd>
            </div>
          </dl>
          <div className="office-links">
            <Link to="/contact">
              Contact Us <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="office-view">
          <img
            loading="lazy"
            {...office}
            fetchPriority="low"
            alt="Ikram Real Estate corporate office in Barisal"
          />
        </div>
      </div>
    </section>
  );
}

const questions = [
  [
    "How do I arrange a site visit?",
    "Call or message us with the project name and a preferred date. Our team will confirm the time and meeting point with you.",
  ],
  [
    "Can I compare floor plans?",
    "Tell us which projects you’re considering and how much space you need. Ask for available layouts, room dimensions, balcony orientation and parking details.",
  ],
  [
    "What does the listed price include?",
    "Prices can vary by unit and floor. Request a written breakdown for your preferred unit, including parking, utilities and any additional charges.",
  ],
  [
    "When will my apartment be ready?",
    "Check the project details for the expected completion date. Contact us for the latest construction update and the handover schedule for your unit.",
  ],
];

function VisitGuide() {
  const [active, setActive] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const element = list.current;
    const answers = Array.from(element.querySelectorAll("p"));
    // Reserve one answer slot, including after a font or viewport change.
    const measure = () => {
      const height = Math.max(...answers.map((answer) => answer.offsetHeight));
      element.style.setProperty("--answer-height", height + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    answers.forEach((answer) => observer.observe(answer));
    return () => observer.disconnect();
  }, []);
  return (
    <section className="estate-wrap visit-guide">
      <div>
        <h2>Property questions</h2>
        <a
          className="estate-text-link"
          href={siteData.contact.whatsappHref}
          target="_blank"
          rel="noreferrer"
        >
          Ask on WhatsApp <FiArrowUpRight />
        </a>
        <img
          className="visit-guide__photo"
          {...keys}
          fetchPriority="low"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="questions" ref={list}>
        {questions.map(([question, answer], index) => (
          <div className="question" key={question}>
            <button
              type="button"
              aria-expanded={active === index}
              aria-disabled={active === index}
              aria-controls={"answer-" + index}
              onClick={() => setActive(index)}
            >
              {question}
              <FiPlus aria-hidden="true" />
            </button>
            <div
              className="answer"
              id={"answer-" + index}
              aria-hidden={active !== index}
            >
              <p>{answer}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="estate">
      <SEO
        path="/"
        structuredData={createLocalBusinessSchema()}
        description="Explore residential and commercial properties in Barisal with Ikram Real Estate."
      />
      <Hero />
      <Portfolio />

      <section className="estate-wrap estate-about">
        <div className="model-frame">
          <img
            loading="lazy"
            {...model}
            fetchPriority="low"
            alt="Illustration of an architectural model on a drafting table"
          />
        </div>
        <div>
          <h2>Ikram Real Estate</h2>
          <p>
            Our team is based in Barisal. We help families and business owners
            compare properties, from a first apartment to a new shopfront.
          </p>
          <p>
            When you visit, we can walk the route to your building, check where
            the afternoon sun falls and show you how much of the floor plan you
            can use.
          </p>
          <dl className="estate-stats">
            {siteData.stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Link to="/about">
            About the company <FiArrowRight />
          </Link>
        </div>
      </section>
      <Office />
      <VisitGuide />
      <section className="estate-contact">
        <img
          loading="lazy"
          {...lounge}
          fetchPriority="low"
          alt="Concept of a living room overlooking the river at sunset"
        />
        <div className="estate-wrap">
          <h2>Arrange a site visit</h2>
          <p>
            Share a project name and a time that works for you. Our Barisal team
            will arrange a visit.
          </p>
          <div className="estate-actions">
            <Link to="/contact">
              Request a visit <FiArrowUpRight />
            </Link>
            <a href={siteData.contact.phoneHref}>
              <FiPhone /> Call us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
