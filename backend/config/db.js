import mongoose from "mongoose";

// Connects our app to MongoDB Atlas using the secret link from .env
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || !uri.startsWith("mongodb")) {
    throw new Error("MONGO_URI is missing. Paste your Atlas link in backend/.env");
  }

  await mongoose.connect(uri, {
    dbName: "mini_social", // always use our own database, never the default "test"
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`MongoDB connected to database: ${mongoose.connection.name}`);
};

export default connectDB;
