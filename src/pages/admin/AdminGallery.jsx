import { mediaRequest, cleanupNotice } from "../../lib/cloudinary";
import { AdminSkeleton } from "../../components/Loading";
import { queryClient } from "../../lib/queryClient";
import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FaImage, FaImages, FaPlus, FaTrash } from "react-icons/fa";

import SEO from "../../components/SEO";
import {
  deleteGalleryImage,
  getGalleryImages,
  uploadGalleryImage,
} from "../../services/galleryService";
import { formatFileSize, optimizeImageToWebP } from "../../utils/imageUtils";
import { buildCloudinaryUrl, isCloudinaryUrl } from "../../utils/cloudinaryUrl";
import "./AdminGallery.css";

const galleryCategories = [
  "General",
  "Exterior",
  "Interior",
  "Apartment",
  "Commercial",
  "Construction",
];

const getCleanGalleryTitle = (image) => {
  if (image?.category) return `${image.category} Gallery`;
  return image?.title || "Gallery Image";
};

const AdminGallery = () => {
  const [selectedCategory, setSelectedCategory] = useState("General");
  const [activeFilter, setActiveFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    data,
    isLoading,
    isError,
    refetch: refetchGallery,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["admin-gallery"],
    initialPageParam: null,
    queryFn: ({ pageParam }) =>
      getGalleryImages({ pageSize: 24, lastDoc: pageParam }),
    getNextPageParam: (page) => page.lastDoc ?? undefined,
  });

  const galleryImages = useMemo(
    () => data?.pages.flatMap((page) => page.items) || [],
    [data],
  );

  const filters = useMemo(() => {
    const categories = galleryImages
      .map((image) => image.category)
      .filter(Boolean);
    return ["All", ...new Set(categories)];
  }, [galleryImages]);

  const filteredImages = useMemo(() => {
    if (activeFilter === "All") return galleryImages;
    return galleryImages.filter((image) => image.category === activeFilter);
  }, [activeFilter, galleryImages]);

  const handleUploadImages = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;

    setIsUploading(true);
    setStatusMessage("Optimizing and uploading images...");
    setErrorMessage("");

    const failed = [];
    const category = selectedCategory;
    try {
      for (const [index, file] of selectedFiles.entries()) {
        setStatusMessage(
          "Uploading " + (index + 1) + " of " + selectedFiles.length + "…",
        );
        try {
          const optimized = await optimizeImageToWebP(file, {
            outputName: category.toLowerCase() + "-" + Date.now() + "-" + index,
          });
          await uploadGalleryImage(optimized, category);
        } catch (error) {
          failed.push(file.name + ": " + error.message);
        }
      }
      const saved = selectedFiles.length - failed.length;
      if (saved) {
        setActiveFilter("All");
        await Promise.all([
          refetchGallery(),
          queryClient.invalidateQueries({ queryKey: ["gallery"] }),
        ]);
      }
      setStatusMessage(
        saved ? saved + " of " + selectedFiles.length + " photos saved." : "",
      );
      setErrorMessage(failed.join(" • "));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };
  const [cleaning, setCleaning] = useState(false);
  useEffect(() => {
    let active = true;
    mediaRequest("cleanup")
      .then(({ pending }) => {
        if (active && pending)
          setStatusMessage(
            "Some photos still need cleanup. Retry in two minutes.",
          );
      })
      .catch(() => {
        if (active)
          setErrorMessage(
            "Could not check storage. Use Finish cleanup to retry.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  async function finishCleanup() {
    setCleaning(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const { finished, pending } = await mediaRequest("cleanup");
      setStatusMessage(
        finished +
          " cleanup jobs finished." +
          (pending ? " More work remains. Retry in two minutes." : ""),
      );
    } catch (e) {
      setErrorMessage(e.message);
    } finally {
      setCleaning(false);
    }
  }
  const openDeleteModal = (image) => {
    setDeleteTarget(image);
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

      const result = await deleteGalleryImage(deleteTarget);
      await Promise.all([
        refetchGallery(),
        queryClient.invalidateQueries({ queryKey: ["gallery"] }),
      ]);

      setActiveFilter("All");
      setStatusMessage("Gallery photo removed. " + cleanupNotice(result));
      setDeleteTarget(null);
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete image.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <SEO title="Admin Gallery" path="/admin/gallery" noindex />
      <div className="admin-content">
        <div className="admin-page-header admin-page-header--row">
          <div>
            <h1>Photo gallery</h1>
          </div>

          <label className="admin-gallery-upload-button">
            <FaPlus aria-hidden="true" />
            {isUploading ? "Uploading..." : "Add photos"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              multiple
              disabled={isUploading}
              onChange={handleUploadImages}
            />
          </label>
        </div>

        <div className="admin-gallery-controls">
          <div className="admin-gallery-category">
            <label htmlFor="gallery-category">Upload category</label>

            <select
              id="gallery-category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {galleryCategories.map((category) => (
                <option value={category} key={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-gallery-filters">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter}
                className={
                  activeFilter === filter
                    ? "admin-gallery-filter is-active"
                    : "admin-gallery-filter"
                }
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-gallery-tools">
          <span>JPG, PNG, WebP or AVIF · 15 MB per photo</span>
          <button
            className="admin-gallery-filter"
            type="button"
            disabled={cleaning || isUploading || isDeleting}
            onClick={finishCleanup}
          >
            {cleaning ? "Checking…" : "Finish cleanup"}
          </button>
        </div>
        {statusMessage && (
          <div role="status" className="admin-gallery-message success">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div role="alert" className="admin-gallery-message error">
            {errorMessage}
          </div>
        )}

        {isLoading && <AdminSkeleton label="Loading Photo gallery" />}

        {!isLoading && isError && (
          <div className="admin-gallery-empty">
            <div>
              <FaImages aria-hidden="true" />
            </div>
            <h2>Unable to load gallery</h2>
            <p>Failed to load gallery images.</p>
          </div>
        )}

        {!isLoading && !isError && filteredImages.length === 0 && (
          <div className="admin-gallery-empty">
            <div>
              <FaImages aria-hidden="true" />
            </div>

            <h2>No gallery images found</h2>
            <p>
              {activeFilter === "All"
                ? "Use Add photos to upload your first image."
                : "Choose another category or load more photos."}
            </p>
          </div>
        )}

        {!isLoading && filteredImages.length > 0 && (
          <div className="admin-gallery-grid">
            {filteredImages.map((image) => {
              const isCloud = isCloudinaryUrl(image.url);
              const thumbUrl = isCloud
                ? buildCloudinaryUrl(image.url, { width: 600 })
                : image.url;

              return (
                <article className="admin-gallery-card" key={image.id}>
                  <div className="admin-gallery-card__image">
                    <img
                      src={thumbUrl}
                      alt={getCleanGalleryTitle(image)}
                      loading="lazy"
                      decoding="async"
                    />

                    <span>{image.category || "General"}</span>

                    <button
                      type="button"
                      onClick={() => openDeleteModal(image)}
                      aria-label="Delete gallery image"
                    >
                      <FaTrash aria-hidden="true" />
                    </button>
                  </div>

                  <div className="admin-gallery-card__body">
                    <h2>{getCleanGalleryTitle(image)}</h2>

                    <p>
                      <FaImage aria-hidden="true" />
                      {image.bytes ? formatFileSize(image.bytes) : "Optimized"}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {hasNextPage && (
          <div className="admin-load-more">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              {isFetchingNextPage ? "Loading..." : "Load more photos"}
            </button>
          </div>
        )}
        {deleteTarget && (
          <div className="admin-delete-modal" role="dialog" aria-modal="true">
            <button
              type="button"
              className="admin-delete-modal__backdrop"
              onClick={closeDeleteModal}
              aria-label="Close delete confirmation"
            />

            <div className="admin-delete-modal__card">
              <div className="admin-delete-modal__icon">
                <FaTrash aria-hidden="true" />
              </div>

              <span>Delete Image</span>
              <h2>Are you sure?</h2>
              <p>
                This will remove the photo from the gallery and delete its
                Cloudinary file if no other listing uses it. This action cannot
                be undone.
              </p>

              <div className="admin-delete-modal__preview">
                <img
                  src={
                    isCloudinaryUrl(deleteTarget.url)
                      ? buildCloudinaryUrl(deleteTarget.url, { width: 800 })
                      : deleteTarget.url
                  }
                  alt={getCleanGalleryTitle(deleteTarget)}
                />

                <div>
                  <strong>{getCleanGalleryTitle(deleteTarget)}</strong>
                  <small>{deleteTarget.category || "General"}</small>
                </div>
              </div>

              <div className="admin-delete-modal__actions">
                <button
                  type="button"
                  className="admin-delete-modal__cancel"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="admin-delete-modal__confirm"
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

export default AdminGallery;
