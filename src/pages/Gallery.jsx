import PropertyImage from "../components/PropertyImage";
import { CardSkeletons } from "../components/Loading";
import PhotoPreview from "../components/PhotoPreview";
import PageHero from "../components/PageHero";
import { useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FaExpandAlt, FaImages } from "react-icons/fa";

import { getGalleryImages } from "../services/galleryService";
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

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["gallery"],
    queryFn: ({ pageParam }) =>
      getGalleryImages({ pageSize: 12, lastDoc: pageParam }),
    getNextPageParam: (lastPage) => lastPage.lastDoc ?? undefined,
  });

  const galleryItems = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const galleryFilters = useMemo(() => {
    const categories = galleryItems
      .map((item) => item.category)
      .filter(Boolean);
    return ["All", ...new Set(categories)];
  }, [galleryItems]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "All") return galleryItems;
    return galleryItems.filter((item) => item.category === activeFilter);
  }, [activeFilter, galleryItems]);

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <>
      <SEO
        title="Gallery"
        description="Browse Ikram Real Estate project gallery with residential, commercial, interior, exterior, and construction property images."
        path="/gallery"
      />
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

            {!isLoading && isError && (
              <div className="gallery-state gallery-state--notice">
                <div>
                  <FaImages aria-hidden="true" />
                </div>
                <h2>Live gallery unavailable</h2>
                <p>Please try again later.</p>
              </div>
            )}

            {!isLoading && !isError && !galleryItems.length && (
              <div className="gallery-state">
                <h2>No photos published yet</h2>
              </div>
            )}
            {!isLoading && galleryItems.length > 0 && (
              <>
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
                    <h2>No images found</h2>
                    <p>Try choosing a different gallery category.</p>
                  </div>
                )}

                {hasNextPage && (
                  <div className="gallery-load-more">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                    >
                      {isFetchingNextPage ? "Loading..." : "Load more"}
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
