import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const createToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Only send safe details to the browser, never the password.
const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
});

export const signup = async (req, res) => {
  const { username, email, password } = req.body || {};

  if (![username, email, password].every((value) => typeof value === "string" && value.trim())) {
    return res.status(400).json({ message: "Username, email and password are required" });
  }

  // bcrypt only reads the first 72 bytes of a password.
  if (password.length < 6 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Password must be 6 to 72 characters long" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, password: hashedPassword });

  res.status(201).json({ token: createToken(user), user: publicUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  // The password is normally hidden, so we ask for it here.
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  const isCorrect = user && (await bcrypt.compare(password, user.password));

  // Same message for both cases, so nobody can guess which emails exist.
  if (!isCorrect) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  res.json({ token: createToken(user), user: publicUser(user) });
};

export const getMe = (req, res) => {
  res.json({ user: publicUser(req.user) });
};
