import crypto from "crypto";
import mongoose from "mongoose";

import { getAuth } from "firebase-admin/auth";

import { app } from "../configs/firebase.js";
import User from "../model/user.model.js";
import redis from "../../../shared/redis/redis.js";

export const login = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Firebase token is required",
      });
    }

    if (mongoose.connection.readyState !== 1) {
      if (process.env.MONGODB_URL) {
        try {
          await mongoose.connect(process.env.MONGODB_URL);
        } catch (dbErr) {
          console.error("MongoDB reconnect attempt failed:", dbErr.message);
        }
      }
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(500).json({
        success: false,
        message: "Database error: MONGODB_URL environment variable is missing or failing to connect on Render.",
      });
    }

    const decoded = await getAuth(app).verifyIdToken(token);

    const email = decoded.email || `${decoded.uid}@firebase.user`;
    const name = decoded.name || email.split("@")[0] || "User";

    let user = await User.findOne({
      $or: [{ firebaseUid: decoded.uid }, { email }],
    });

    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        email,
        name,
      });
    } else if (!user.firebaseUid) {
      user.firebaseUid = decoded.uid;
      await user.save();
    }

    const sessionId = crypto.randomUUID();

    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        interviewCoin: user.interviewCoin,
      }),
      "EX",
      60 * 60 * 24 * 7,
    );

    res.cookie("session", sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.json({ success: true, user, token: sessionId });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(error.code === "auth/argument-error" || error.code === "auth/invalid-id-token" ? 401 : 500).json({
      success: false,
      message: error.message || "Login failed",
    });
  }
};

const getSessionIdFromReq = (req) => {
  const authHeader = req.headers.authorization;
  return req.cookies?.session || (authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null) || req.headers["x-session-id"];
};

export const logout = async (req, res) => {
  try {
    const sessionId = getSessionIdFromReq(req);

    if (sessionId) {
      await redis.del(`session:${sessionId}`);
    }

    res.clearCookie("session", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    return res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const useInterviewCoins = async (req, res) => {
  try {
    const sessionId = getSessionIdFromReq(req);

    const session = await redis.get(`session:${sessionId}`);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired or invalid",
      });
    }

    const sessionData = JSON.parse(session);

    const { coins, action } = req.body;

    if (!coins) {
      return res.status(400).json({
        success: false,
        message: "Coins are required",
      });
    }

    const user = await User.findById(sessionData.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Not enough coins
    if (user.interviewCoin < coins) {
      return res.status(403).json({
        success: false,
        message: "Not enough interview coins",
        interviewCoin: user.interviewCoin,
      });
    }

    // Deduct coins
    user.interviewCoin -= coins;

    await user.save();
    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: user._id,

        name: user.name,

        email: user.email,

        interviewCoin: user.interviewCoin,
      }),
      "EX",
      60 * 60 * 24 * 7,
    );

    return res.status(200).json({
      success: true,
      message: "Interview coins updated successfully",
      action,
      interviewCoin: user.interviewCoin,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addCoins = async (req, res) => {
  try {
    const sessionId = getSessionIdFromReq(req);

    const session = await redis.get(`session:${sessionId}`);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired",
      });
    }

    const sessionData = JSON.parse(session);

    const { coins } = req.body;

    if (!coins || coins <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid coins are required",
      });
    }

    const user = await User.findById(sessionData.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.interviewCoin += Number(coins);

    await user.save();

    // Update Redis Session
    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        interviewCoin: user.interviewCoin,
      }),
      "EX",
      60 * 60 * 24 * 7,
    );

    return res.status(200).json({
      success: true,
      message: "Coins added successfully",
      interviewCoin: user.interviewCoin,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
