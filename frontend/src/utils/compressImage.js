const MAX_SIDE = 1280;
const MAX_BYTES = 2 * 1024 * 1024;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Makes a photo smaller before upload, so it loads fast and saves storage.
export const compressImage = async (file) => {
  if (!IMAGE_TYPES.includes(file.type)) {
    throw new Error("Please choose a JPG, PNG, WEBP or GIF photo");
  }

  // Redrawing a GIF would stop its animation, so we keep it as it is.
  if (file.type === "image/gif") {
    if (file.size > MAX_BYTES) throw new Error("GIF must be smaller than 2 MB");
    return file;
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This photo could not be opened. Please try another one");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff"; // JPG has no transparency, so use white behind it
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
  if (!blob) throw new Error("This photo could not be opened. Please try another one");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
};
