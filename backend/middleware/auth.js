import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Runs before private routes. It checks the login token and finds the user.
const protect = async (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please log in first" });
  }

  let userId;
  try {
    userId = jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return res.status(401).json({ message: "Your login has expired. Please log in again" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(401).json({ message: "This account no longer exists" });
  }

  req.user = user;
  next();
};

export default protect;
