import express from "express"
import dotenv from "dotenv"
dotenv.config()
import { connectDB } from "./configs/db.js"
import roadmapRouter from "./routes/roadmap.route.js"
import dns from "dns"
dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
])
const app = express()
app.use(express.json())

const PORT = process.env.PORT || 6004

app.use("/",roadmapRouter)

app.listen(PORT , ()=>{
    console.log(`Roadmap-service Started on ${PORT}`)
    connectDB()
    
})