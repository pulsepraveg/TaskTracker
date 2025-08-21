import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

import dotenv from "dotenv";
dotenv.config();

export const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies?.jwt;

        if (!token) {
            return res.status(401).json({ message: "Unauthorized: No token" });
        }

        // Verify JWT
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            const isExpired = err.name === "TokenExpiredError";
            return res.status(401).json({
                message: isExpired ? "Session expired. Please login again." : "Invalid token",
            });
        }

        // Fetch user by ID, excluding password
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Middleware error in protectRoute:", error);
        res.status(500).json({
            message: process.env.NODE_ENV === "production" ? "Internal server error" : error.message,
        });
    }
};
