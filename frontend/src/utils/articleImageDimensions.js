// Dimensions are usable only for the exact image that was measured.
export const getArticleImageDimensions = (article) => {
  const image = typeof article?.image === "string" ? article.image.trim() : "";
  const dimensions = article?.image_dimensions;
  if (!image || dimensions?.url !== image ||
      !Number.isSafeInteger(dimensions.width) || dimensions.width <= 0 ||
      !Number.isSafeInteger(dimensions.height) || dimensions.height <= 0) return null;
  return { url: image, width: dimensions.width, height: dimensions.height };
};
