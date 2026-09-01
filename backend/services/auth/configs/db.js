import mongoose from "mongoose"

export const connectDb = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      console.error("MONGODB_URL environment variable is missing for Auth service!")
      return
    }
    const mongoUrl = process.env.MONGODB_URL.trim().replace(/^["']|["']$/g, "")
    await mongoose.connect(mongoUrl)
    console.log("Auth Service DB Connected successfully")
  } catch (err) {
    console.error("Error connecting to MongoDB in Auth service:", err.message)
  }
}