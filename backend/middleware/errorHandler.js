// Every error in the app ends up here, so users always get a clear message.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // A schema rule was broken, for example an invalid email.
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)[0].message;
    return res.status(400).json({ message });
  }

  // The id in the link is not a real MongoDB id.
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id" });
  }

  // A unique value (email or username) is already taken.
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ message: `This ${field} is already in use` });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Photo must be smaller than 2 MB" });
  }

  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status >= 500 ? "Something went wrong. Please try again" : err.message,
  });
};

export default errorHandler;
