import PropertyImage from "../components/PropertyImage";
import { RouteSkeleton } from "../components/Loading";
import PhotoPreview from "../components/PhotoPreview";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaBath,
  FaBed,
  FaBuilding,
  FaCalendarAlt,
  FaCar,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaRulerCombined,
} from "react-icons/fa";
import SEO from "../components/SEO";
import { createProjectSchema } from "../utils/seoSchemas";
import { getProjectBySlug } from "../services/projectService";
import { useQuery } from "@tanstack/react-query";
import { useWebsite } from "../lib/useWebsite";
import "./Projects.css";

const getProjectImage = (project) => {
  return (
    project?.coverImage || project?.image || project?.images?.[0]?.url || ""
  );
};

const getProjectGallery = (project) => {
  if (project?.images?.length) {
    return project.images.map((image) => image.url);
  }

  return project?.gallery || [];
};

const ProjectDetails = () => {
  const siteData = useWebsite();
  const { slug } = useParams();
  const [previewIndex, setPreviewIndex] = useState(null);
  const {
    data: project,
    isError,
    isPending,
  } = useQuery({
    queryKey: ["project", slug],
    queryFn: () => getProjectBySlug(slug),
    staleTime: 0,
  });
  if (isPending) return <RouteSkeleton detail />;
  if (isError) {
    return (
      <div className="property-page project-details-page">
        <section className="section project-details-content">
          <div className="container">
            <div className="projects-empty">
              <h2>Project unavailable</h2>
              <Link to="/projects">Back to projects</Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  const galleryImages = getProjectGallery(project);
  const specs = [
    {
      label: "Property Type",
      value: project.type || "Property",
      icon: FaBuilding,
    },
    {
      label: "Floor area",
      value: project.size || "On request",
      icon: FaRulerCombined,
    },
    {
      label: "Bedrooms",
      value: project.beds || "N/A",
      icon: FaBed,
    },
    {
      label: "Bathrooms",
      value: project.baths || "N/A",
      icon: FaBath,
    },
    {
      label: "Parking",
      value: project.parking || "On request",
      icon: FaCar,
    },
    {
      label: "Completion",
      value: project.completion || "On request",
      icon: FaCalendarAlt,
    },
  ];

  const heroImageUrl = getProjectImage(project);

  return (
    <>
      <SEO
        title={project.title}
        description={
          project.description ||
          `View details, location, price, size, features, and amenities for ${project.title} by Ikram Real Estate.`
        }
        path={`/projects/${project.slug}`}
        image={project.coverImage || project.image || project.images?.[0]?.url}
        structuredData={createProjectSchema(project)}
      />
      <div className="property-page project-details-page">
        <section className="pd-hero">
          <div className="pd-hero__media">
            <PropertyImage
              src={heroImageUrl}
              sizes="100vw"
              hero
              alt={`${project.title} project`}
              fetchPriority="high"
              decoding="async"
              width="1600"
              height="1000"
            />
          </div>

          <div className="pd-hero__overlay" />

          <div className="pd-hero__container">
            <div className="pd-hero__panel">
              <div className="pd-hero__top">
                <Link to="/projects" className="pd-hero__back">
                  <FaArrowLeft aria-hidden="true" />
                  Back to Projects
                </Link>

                <span className={`pd-hero__status ${project.status}`}>
                  {project.statusText}
                </span>
              </div>

              <h1>{project.title}</h1>

              <p>
                <FaMapMarkerAlt aria-hidden="true" />
                <span>{project.location}</span>
              </p>
            </div>
          </div>
        </section>
        <section className="section project-details-content">
          <div className="container project-details-grid">
            <div className="project-details-main">
              {previewIndex !== null && (
                <PhotoPreview
                  items={galleryImages.map((url, i) => ({
                    url,
                    title: project.title,
                    category: `Photo ${i + 1} of ${galleryImages.length}`,
                  }))}
                  start={previewIndex}
                  onClose={() => setPreviewIndex(null)}
                />
              )}
              {galleryImages.length > 0 && (
                <div className="project-details-gallery">
                  {galleryImages.map((image, index) => {
                    return (
                      <button
                        type="button"
                        key={index}
                        onClick={() => setPreviewIndex(index)}
                        aria-label={"View photo " + (index + 1)}
                      >
                        <PropertyImage
                          src={image}
                          sizes="(max-width:820px) 28vw, 17vw"
                          alt={`${project.title} gallery ${index + 1}`}
                          loading="lazy"
                          decoding="async"
                          width="800"
                          height="600"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="project-details-panel">
                <span className="eyebrow">Project Overview</span>

                <h2>{project.title}</h2>

                <p>{project.overview || project.description}</p>
              </div>

              {project.features?.length > 0 && (
                <div className="project-details-panel">
                  <span className="eyebrow">Key Features</span>

                  <h2>Property features</h2>

                  <div className="project-details-list">
                    {project.features.map((feature) => (
                      <p key={feature}>
                        <FaCheckCircle aria-hidden="true" />
                        <span>{feature}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {project.amenities?.length > 0 && (
                <div className="project-details-panel">
                  <span className="eyebrow">Amenities</span>

                  <h2>Shared facilities</h2>

                  <div className="project-details-amenities">
                    {project.amenities.map((amenity) => (
                      <span key={amenity}>{amenity}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="project-details-sidebar">
              <div className="project-details-summary">
                <h2>Project Summary</h2>

                <strong>{project.price || "Contact for price"}</strong>

                <div className="project-details-specs">
                  {specs.map((spec) => {
                    const Icon = spec.icon;

                    return (
                      <div key={spec.label}>
                        <Icon aria-hidden="true" />
                        <span>{spec.label}</span>
                        <strong>{spec.value}</strong>
                      </div>
                    );
                  })}
                </div>

                <a
                  href={siteData.contact.phoneHref}
                  className="btn btn-primary"
                >
                  <FaPhoneAlt aria-hidden="true" />
                  Call for Details
                </a>

                <Link
                  to={"/contact?project=" + encodeURIComponent(project.title)}
                  className="project-details-contact"
                >
                  Enquire about this project
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </>
  );
};

export default ProjectDetails;
