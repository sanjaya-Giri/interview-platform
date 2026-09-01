import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      console.error("MONGODB_URL environment variable is missing for Resume service!");
      return;
    }
    const mongoUrl = process.env.MONGODB_URL.trim().replace(/^["']|["']$/g, "");
    await mongoose.connect(mongoUrl);
    console.log("Resume Service DB Connected successfully");
  } catch (error) {
    console.error("MongoDB error in Resume service:", error.message);
  }
};