import "dotenv/config";
import cors from "cors";
import express from "express";
import connectDB from "./config/db.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

const app = express();

// Hosting services choose the port for us. On our own computer we use 5000.
const PORT = process.env.PORT || 5000;
// Remove extra spaces, line breaks or a last "/" that can slip in when pasting.
const CLIENT_URL = (process.env.CLIENT_URL || "http://localhost:5173").trim().replace(/\/+$/, "");

// Vercel also gives each upload its own link, such as
// mini-social-frontend-abc123-apurva1.vercel.app, so we accept those too.
const VERCEL_LINKS = /^https:\/\/mini-social-frontend-[a-z0-9-]+-apurva1\.vercel\.app$/;

// Lets our website use this API from the browser.
app.use(cors({ origin: [CLIENT_URL, VERCEL_LINKS] }));
app.use(express.json()); // lets Express read JSON sent by the frontend

app.get("/", (req, res) => {
  res.json({ message: "Mini Social API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "This page does not exist" });
});
app.use(errorHandler);

// Connect to the database first, then start accepting requests.
try {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in backend/.env");
  }

  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}
