import multer from "multer";

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Keeps the uploaded photo in memory so we can save it in MongoDB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, // 2 MB
  fileFilter: (req, file, done) => {
    if (allowedTypes.includes(file.mimetype)) return done(null, true);

    const error = new Error("Please choose a JPG, PNG, WEBP or GIF photo");
    error.status = 400;
    done(error);
  },
});

export default upload;
