import mongoose from "mongoose"

export const connectDb = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      console.error("MONGODB_URL environment variable is missing!")
      return
    }
    await mongoose.connect(process.env.MONGODB_URL)
    console.log("MongoDB Connected successfully")
  } catch (err) {
    console.error("Error connecting to MongoDB:", err.message)
  }
}