import { useRef, useEffect, useState } from "react";
import PropertyImage from "./PropertyImage";
import "./PhotoPreview.css";
export default function PhotoPreview({ items, start, onClose }) {
  const [index, setIndex] = useState(start);
  const selectedImage = items[index] ?? items[0];
  const preview = useRef(null);
  useEffect(() => {
    preview.current?.showModal();
  }, []);
  function step(delta) {
    setIndex((i) => (i + delta + items.length) % items.length);
  }
  if (!selectedImage) return null;
  return (
    <dialog
      className="gallery-modal"
      ref={preview}
      aria-label={selectedImage.title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) preview.current.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div className="gallery-modal__content">
        <button
          type="button"
          className="gallery-modal__close"
          onClick={() => preview.current.close()}
          aria-label="Close gallery preview"
        >
          ×
        </button>

        <PropertyImage
          key={selectedImage.url}
          src={selectedImage.url}
          sizes="(min-width:1200px) 1100px, 92vw"
          loading="eager"
          alt={selectedImage.alt || selectedImage.title}
        />

        <div className="gallery-modal__info">
          <div aria-live="polite">
            <span>{selectedImage.category || "General"}</span>
            <h2>{selectedImage.title}</h2>
          </div>
          {items.length > 1 && (
            <div className="preview-nav">
              <button aria-label="Previous photo" onClick={() => step(-1)}>
                ←
              </button>
              <button aria-label="Next photo" onClick={() => step(1)}>
                →
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
