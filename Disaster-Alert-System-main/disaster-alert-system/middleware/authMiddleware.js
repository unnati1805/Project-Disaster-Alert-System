import jwt from "jsonwebtoken";
import User from "../models/User.js";

export function protectOrInternal(req, res, next) {
  const internalKey = req.headers["x-internal-key"];

  if (internalKey && internalKey === process.env.INTERNAL_SECRET) {
    req.user = null;
    return next();
  }

  return protect(req, res, next);
}

export const protect = async (req, res, next) => {
  const bearer = req.headers.authorization;
  if (!bearer || !bearer.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized" });
  }

  const token = bearer.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    next();
  } catch (err) {
    res.status(401).json({ message: "Token invalid" });
  }
};
