import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      console.error("MONGODB_URL environment variable is missing for Roadmap service!");
      return;
    }
    const mongoUrl = process.env.MONGODB_URL.trim().replace(/^["']|["']$/g, "");
    await mongoose.connect(mongoUrl);
    console.log("Roadmap Service DB Connected successfully");
  } catch (error) {
    console.error("MongoDB error in Roadmap service:", error.message);
  }
};