import PropertyImage from "../components/PropertyImage";
import { CardSkeletons } from "../components/Loading";
import PageHero from "../components/PageHero";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  FaArrowRight,
  FaBath,
  FaBed,
  FaBuilding,
  FaMapMarkerAlt,
  FaRulerCombined,
  FaSearch,
} from "react-icons/fa";

import SEO from "../components/SEO";
import { getProjects } from "../services/projectService";
import { projectFilters } from "../data/projectsData";
import { twilight as heroProjectImage } from "../data/siteImages";
import "./Projects.css";

const getProjectImage = (project) => {
  return project.coverImage || project.image || project.images?.[0]?.url || "";
};

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["projects"],
    queryFn: ({ pageParam }) =>
      getProjects({ pageSize: 12, lastDoc: pageParam }),
    getNextPageParam: (lastPage) => lastPage.lastDoc ?? undefined,
  });

  const projects = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const filteredProjects = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesFilter =
        activeFilter === "all" || project.status === activeFilter;

      const matchesSearch =
        !normalizedSearch ||
        project.title?.toLowerCase().includes(normalizedSearch) ||
        project.location?.toLowerCase().includes(normalizedSearch) ||
        project.type?.toLowerCase().includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm, projects]);

  return (
    <>
      <SEO
        title="Projects"
        description="Explore residential and commercial property projects by Ikram Real Estate with project details, locations, pricing, sizes, and amenities."
        path="/projects"
      />
      <div className="property-page projects-page">
        <PageHero
          image={heroProjectImage}
          label="Barisal, Bangladesh"
          title="Our"
          accent="projects"
        >
          Browse homes and commercial spaces by location, property type or
          project status.
        </PageHero>

        <section className="section projects-section">
          <div className="container">
            <div className="projects-toolbar">
              <div className="projects-search">
                <FaSearch aria-hidden="true" />

                <input
                  type="search"
                  placeholder="Search by project, location, or type"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  aria-label="Search projects"
                />
              </div>

              <div className="projects-filters" aria-label="Project filters">
                {projectFilters.map((filter) => (
                  <button
                    type="button"
                    key={filter.value}
                    className={
                      activeFilter === filter.value
                        ? "projects-filter is-active"
                        : "projects-filter"
                    }
                    aria-pressed={activeFilter === filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {isLoading && <CardSkeletons />}

            {!isLoading && isError && (
              <div className="projects-empty">
                <h2>Live data unavailable</h2>
                <p>
                  Please try again later or contact our office for availability.
                </p>
              </div>
            )}

            {!isLoading && filteredProjects.length > 0 ? (
              <>
                <div className="projects-grid">
                  {filteredProjects.map((project) => {
                    const imageUrl = getProjectImage(project);

                    return (
                      <article className="projects-card" key={project.id}>
                        <Link
                          to={`/projects/${project.slug}`}
                          className="projects-card__image"
                          aria-label={`View ${project.title} details`}
                        >
                          <PropertyImage
                            src={imageUrl}
                            alt={`${project.title} property project`}
                            loading="lazy"
                            decoding="async"
                            width="800"
                            height="600"
                          />

                          <span
                            className={`projects-card__status ${project.status}`}
                          >
                            {project.statusText}
                          </span>
                        </Link>

                        <div className="projects-card__body">
                          <p className="projects-card__location">
                            <FaMapMarkerAlt aria-hidden="true" />
                            <span>{project.location}</span>
                          </p>

                          <div className="projects-card__header">
                            <h2>{project.title}</h2>
                            <strong>
                              {project.price || "Contact for price"}
                            </strong>
                          </div>

                          <p className="projects-card__description">
                            {project.description}
                          </p>

                          <div className="projects-card__features">
                            <div>
                              <FaBuilding aria-hidden="true" />
                              <span>{project.type || "Property"}</span>
                            </div>

                            <div>
                              <FaRulerCombined aria-hidden="true" />
                              <span>{project.size || "Size on request"}</span>
                            </div>

                            {project.beds && project.beds !== "N/A" && (
                              <div>
                                <FaBed aria-hidden="true" />
                                <span>{project.beds || "N/A"} Beds</span>
                              </div>
                            )}
                            {project.baths && project.baths !== "N/A" && (
                              <div>
                                <FaBath aria-hidden="true" />
                                <span>{project.baths || "N/A"} Baths</span>
                              </div>
                            )}
                          </div>

                          <Link
                            to={`/projects/${project.slug}`}
                            aria-label={"View project: " + project.title}
                            className="projects-card__link"
                          >
                            View project
                            <FaArrowRight aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            ) : null}

            {hasNextPage && (
              <div className="projects-load-more">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? "Loading..." : "Load more projects"}
                </button>
              </div>
            )}
            {!isLoading && !isError && filteredProjects.length === 0 && (
              <div className="projects-empty">
                <h2>
                  {projects.length
                    ? "No matching projects on this page"
                    : "No projects published yet"}
                </h2>
                <p>
                  {projects.length
                    ? "Try another location, name or property type."
                    : "Contact our office for current availability."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default Projects;
