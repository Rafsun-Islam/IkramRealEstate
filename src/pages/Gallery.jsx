import QueryNotice from "../components/QueryNotice";
import PropertyImage from "../components/PropertyImage";
import { CardSkeletons } from "../components/Loading";
import PhotoPreview from "../components/PhotoPreview";
import PageHero from "../components/PageHero";
import { useState } from "react";
import { useGallery } from "../lib/useGallery";
import { FaExpandAlt, FaImages } from "react-icons/fa";

import { hero3 as galleryHeroImage } from "../data/siteImages";
import "./Gallery.css";
import SEO from "../components/SEO";

const getGalleryImageUrl = (item) => item?.url || item?.image || "";

const getCleanGalleryTitle = (item) => {
  return item?.title || item?.alt || item?.category || "Gallery image";
};

const Gallery = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const gallery = useGallery(activeFilter, 12);
  const {
    items: filteredItems,
    filters: galleryFilters,
    isLoading,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = gallery;
  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <>
      <SEO path="/gallery" />
      <div className="property-page gallery-page">
        <PageHero
          image={galleryHeroImage}
          label="Ikram Real Estate"
          title="Project"
          accent="gallery"
        >
          Explore the layouts, materials and finishes of our residential and
          commercial spaces.
        </PageHero>

        <section className="section gallery-section">
          <div className="container">
            {isLoading && <CardSkeletons gallery />}

            {!isFetchNextPageError && (
              <QueryNotice query={gallery} label="gallery photos" />
            )}

            {(activeFilter !== "All" || filteredItems.length > 0) && (
              <div className="gallery-filters" aria-label="Gallery filters">
                {galleryFilters.map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    className={
                      activeFilter === filter
                        ? "gallery-filter is-active"
                        : "gallery-filter"
                    }
                    aria-pressed={activeFilter === filter}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            )}
            {gallery.data && (
              <>
                {filteredItems.length > 0 ? (
                  <div className="gallery-grid">
                    {filteredItems.map((item) => {
                      const imageUrl = getGalleryImageUrl(item);

                      return (
                        <article
                          className="gallery-card"
                          key={item.id || item.publicId || item.url}
                        >
                          <button
                            type="button"
                            className="gallery-card__button"
                            onClick={() => setSelectedImage(item)}
                            aria-label={`View ${getCleanGalleryTitle(item)}`}
                          >
                            <PropertyImage
                              src={imageUrl}
                              sizes="(max-width:630px) 88vw, (min-width:1550px) 660px, 44vw"
                              alt={item.alt || getCleanGalleryTitle(item)}
                              loading="lazy"
                              decoding="async"
                              width="800"
                              height="600"
                            />

                            <span className="gallery-card__overlay">
                              <span>
                                <small>{item.category || "General"}</small>
                                <strong>{getCleanGalleryTitle(item)}</strong>
                              </span>

                              <FaExpandAlt aria-hidden="true" />
                            </span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="gallery-state">
                    <div>
                      <FaImages aria-hidden="true" />
                    </div>
                    <h2>
                      {activeFilter === "All"
                        ? "No photos published yet"
                        : "No images found"}
                    </h2>
                    {activeFilter !== "All" && (
                      <p>Try choosing a different gallery category.</p>
                    )}
                  </div>
                )}

                {hasNextPage && (
                  <div className="gallery-load-more">
                    {isFetchNextPageError && (
                      <p role="status">
                        Couldn’t load more photos. Please try again.
                      </p>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage || gallery.isPaused}
                    >
                      {isFetchingNextPage
                        ? "Loading..."
                        : isFetchNextPageError
                          ? "Try again"
                          : "Load more"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {selectedImage && (
          <PhotoPreview
            items={filteredItems.map((item) => ({
              url: getGalleryImageUrl(item),
              title: getCleanGalleryTitle(item),
              category: item.category,
              alt: item.alt,
            }))}
            start={filteredItems.indexOf(selectedImage)}
            onClose={closeModal}
          />
        )}
      </div>
    </>
  );
};

export default Gallery;
