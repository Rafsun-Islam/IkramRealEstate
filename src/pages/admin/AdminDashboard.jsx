import { Link } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FiArrowRight, FiPlus, FiImage, FiEdit2 } from "react-icons/fi";
import { getProjects } from "../../services/projectService";
import { getContactMessages } from "../../services/contactService";
import PropertyImage from "../../components/PropertyImage";
import { AdminSkeleton } from "../../components/Loading";
import SEO from "../../components/SEO";
import "./AdminDashboard.css";

function Recent({ title, path, query, children, empty }) {
  const items = query.data?.pages[0]?.items || [];
  return (
    <section className="recent-panel">
      <header>
        <h2>{title}</h2>
        <Link to={path}>
          View all <FiArrowRight />
        </Link>
      </header>
      {query.isPending ? (
        <AdminSkeleton label={"Loading " + title} />
      ) : query.isError ? (
        <p role="alert">
          Unable to load this list.{" "}
          <button onClick={() => query.refetch()}>Retry</button>
        </p>
      ) : items.length ? (
        items.slice(0, 4).map(children)
      ) : (
        <p>{empty}</p>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const projects = useInfiniteQuery({
    queryKey: ["admin-projects"],
    queryFn: ({ pageParam }) =>
      getProjects({ pageSize: 20, lastDoc: pageParam }),
    getNextPageParam: (page) => page.lastDoc ?? undefined,
  });
  const inbox = useInfiniteQuery({
    queryKey: ["admin-messages"],
    queryFn: ({ pageParam }) =>
      getContactMessages({ pageSize: 20, lastDoc: pageParam }),
    getNextPageParam: (page) => page.lastDoc ?? undefined,
  });
  return (
    <>
      <SEO title="Dashboard" path="/admin/dashboard" noindex />
      <div className="admin-content">
        <header className="admin-page-header admin-page-header--row">
          <h1>Overview</h1>
          <div className="dashboard-actions">
            <Link to="/admin/gallery">
              <FiImage />
              Gallery
            </Link>
            <Link className="admin-primary-action" to="/admin/projects/new">
              <FiPlus />
              Add project
            </Link>
          </div>
        </header>
        <div className="admin-dashboard-grid">
          <Recent
            title="Latest projects"
            path="/admin/projects"
            query={projects}
            empty="No projects yet. Add a project to get started."
          >
            {(project) => (
              <Link
                key={project.id}
                className="recent-entry"
                to={"/admin/projects/" + project.id + "/edit"}
              >
                <PropertyImage
                  src={
                    project.coverImage ||
                    project.image ||
                    project.images?.[0]?.url
                  }
                  sizes="68px"
                  width={68}
                  height={60}
                />
                <div>
                  <small>{project.statusText || project.status}</small>
                  <strong>{project.title}</strong>
                  <span>{project.location}</span>
                </div>
                <FiEdit2 aria-label="Edit project" />
              </Link>
            )}
          </Recent>
          <Recent
            title="Latest enquiries"
            path="/admin/messages"
            query={inbox}
            empty="New contact form enquiries will appear here."
          >
            {(message) => (
              <Link
                key={message.id}
                className="recent-entry"
                to="/admin/messages"
              >
                <div>
                  <small>
                    {message.status === "unread" ? "Unread" : "Read"}
                    {message.createdAt?.toDate &&
                      " · " +
                        message.createdAt
                          .toDate()
                          .toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                          })}
                  </small>
                  <strong>{message.name}</strong>
                  <span>{message.subject}</span>
                </div>
                <FiArrowRight aria-hidden="true" />
              </Link>
            )}
          </Recent>
        </div>
      </div>
    </>
  );
}
