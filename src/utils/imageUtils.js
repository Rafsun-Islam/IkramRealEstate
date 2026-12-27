const loadImage = (file) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const imageUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error("Failed to load image."));
    };

    image.src = imageUrl;
  });
};

export const optimizeImageToWebP = async (
  file,
  { maxWidth = 1600, quality = 0.78, outputName = "optimized-image" } = {},
) => {
  if (
    !file ||
    !["image/png", "image/jpeg", "image/webp", "image/avif"].includes(file.type)
  ) {
    throw new Error("Choose a JPG, PNG, WebP or AVIF image.");
  }

  if (file.size > 15 * 1024 * 1024)
    throw new Error("Choose an image up to 15 MB.");
  const image = await loadImage(file);

  const scale = Math.min(1, maxWidth / Math.max(image.width, image.height));
  const targetWidth = Math.max(1, Math.round(image.width * scale));
  const targetHeight = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const context = canvas.getContext("2d");

  context.drawImage(image, 0, 0, targetWidth, targetHeight);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error("Image optimization failed."));
        }
      },
      "image/webp",
      quality,
    );
  });

  if (blob.type !== "image/webp" || blob.size > 3145728)
    throw new Error(
      "Could not optimize this image under 3 MB. Try a smaller image.",
    );
  return new File([blob], `${outputName}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });
};

export const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";

  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(2)} MB`;
};
