import { cleanupNotice } from "../../lib/cloudinary";
import { useLocation } from "react-router-dom";
import PropertyImage from "../../components/PropertyImage";
import { AdminSkeleton } from "../../components/Loading";
import { invalidateProjects } from "../../lib/queryClient";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FaEdit, FaEye, FaPlus, FaTrash } from "react-icons/fa";

import {
  deleteProject,
  getProjectInventory,
} from "../../services/projectService";
import "./AdminProjects.css";
import SEO from "../../components/SEO";

const getProjectImage = (project) => {
  return project.coverImage || project.image || project.images?.[0]?.url || "";
};

const AdminProjects = () => {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const location = useLocation();
  const [statusMessage, setStatusMessage] = useState(
    location.state?.notice || "",
  );
  const [errorMessage, setErrorMessage] = useState("");

  const [limit, setLimit] = useState(20);
  const {
    data: inventory = [],
    isLoading,
    isError,
  } = useQuery({ queryKey: ["admin-inventory"], queryFn: getProjectInventory });
  const adminProjects = inventory.slice(0, limit);
  const flagged = inventory.filter((item) => item.issues.length).length;
  const openDeleteModal = (project) => {
    setDeleteTarget(project);
    setStatusMessage("");
    setErrorMessage("");
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      setErrorMessage("");

      const result = await deleteProject(deleteTarget);
      await invalidateProjects();

      setStatusMessage("Project deleted. " + cleanupNotice(result));
      setDeleteTarget(null);
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete project.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <SEO title="Admin Projects" path="/admin/projects" noindex />
      <div className="admin-content">
        <div className="admin-page-header admin-page-header--row">
          <div>
            <h1>Property projects</h1>
          </div>

          <Link to="/admin/projects/new" className="admin-primary-action">
            <FaPlus aria-hidden="true" />
            Add project
          </Link>
        </div>

        {errorMessage && <p role="alert">{errorMessage}</p>}
        {statusMessage && (
          <div className="admin-projects-message success">{statusMessage}</div>
        )}

        <div className="admin-projects-card">
          <div className="admin-projects-card__header">
            <strong>Project list</strong>
            <span>
              {inventory.length}{" "}
              {inventory.length === 1 ? "project" : "projects"}
            </span>
          </div>

          {flagged > 0 && (
            <div className="admin-projects-message" role="status">
              Review the flagged listings below. Give each project a unique URL.
              Saving a listing fills in missing dates with the current time.
            </div>
          )}
          {isLoading && <AdminSkeleton label="Loading Property projects" />}

          {!isLoading && isError && (
            <div className="admin-projects-message error">
              Failed to load projects.
            </div>
          )}

          {!isLoading && !isError && adminProjects.length === 0 && (
            <div className="admin-projects-message">
              No projects added yet. Click “Add Project” to create one.
            </div>
          )}

          {!isLoading && adminProjects.length > 0 && (
            <>
              <div className="admin-project-list">
                {adminProjects.map((project) => (
                  <article className="admin-project-row" key={project.id}>
                    <PropertyImage
                      sizes="(max-width:480px) 88vw, 112px"
                      src={getProjectImage(project)}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                    />

                    <div className="admin-project-row__info">
                      <span className={`admin-status ${project.status}`}>
                        {project.statusText}
                      </span>
                      <h2>{project.title}</h2>
                      <p>{project.location}</p>
                      {project.issues.length > 0 && (
                        <small className="inventory-warning">
                          {project.issues.join(" · ")}
                        </small>
                      )}
                    </div>

                    <div className="admin-project-row__meta">
                      <span>{project.type}</span>
                      <strong>{project.price || "Price not added"}</strong>
                    </div>

                    <div className="admin-project-row__actions">
                      <Link
                        to={`/projects/${project.slug}`}
                        title="View project"
                      >
                        <FaEye />
                      </Link>

                      <Link
                        to={`/admin/projects/${project.id}/edit`}
                        title="Edit project"
                      >
                        <FaEdit />
                      </Link>

                      <button
                        type="button"
                        title="Delete project"
                        onClick={() => openDeleteModal(project)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {limit < inventory.length && (
                <div className="admin-load-more">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setLimit((n) => n + 20)}
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {deleteTarget && (
          <div
            className="admin-project-delete-modal"
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              className="admin-project-delete-modal__backdrop"
              onClick={closeDeleteModal}
              aria-label="Close delete confirmation"
            />
            <div className="admin-project-delete-modal__card">
              <div className="admin-project-delete-modal__icon">
                <FaTrash aria-hidden="true" />
              </div>

              <span>Delete Project</span>
              <h2>Are you sure?</h2>
              <p>
                This project will be removed from the admin dashboard and public
                website. Unused managed photos will also be deleted from
                Cloudinary. This action cannot be undone.
              </p>

              <div className="admin-project-delete-modal__preview">
                <PropertyImage
                  sizes="(max-width:480px) 88vw, 112px"
                  src={getProjectImage(deleteTarget)}
                  alt={deleteTarget.title}
                />
                <div>
                  <strong>{deleteTarget.title}</strong>
                  <small>{deleteTarget.location || "Project location"}</small>
                </div>
              </div>

              <div className="admin-project-delete-modal__actions">
                <button
                  type="button"
                  className="admin-project-delete-modal__cancel"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="admin-project-delete-modal__confirm"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminProjects;
