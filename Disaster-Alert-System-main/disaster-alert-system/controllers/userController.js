import User from "../models/User.js";
import jwt from "jsonwebtoken";

const generateToken = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const registerUser = async (req,res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "Email already registered" });
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ token: generateToken(user._id, user.role), user });
};

export const loginUser = async (req,res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: "Invalid creds" });
  res.json({ token: generateToken(user._id, user.role), user });
};

export const getProfile = async (req,res) => {
  res.json(req.user);
};
