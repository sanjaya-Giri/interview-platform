import express from "express"
import dotenv from "dotenv"
dotenv.config()
import proxy from "express-http-proxy"
import cors from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import { isAuth } from "./middleware/isAuth.js"
import { proxyWithHeaders } from "./utils/proxyWithHeaders.js"

const app = express()
app.use(express.json())

const allowedOrigins = [
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
  "https://frontend-eta-orpin-74.vercel.app"
].filter(Boolean)

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, "")) || process.env.NODE_ENV !== "production") {
            callback(null, true)
        } else {
            callback(null, true)
        }
    },
    credentials: true
}))

app.use(morgan("dev"))
app.use(cookieParser())

const PORT = process.env.PORT || 6000

app.get("/" , (req,res)=>{
    res.send("Hello from Gateway")
})


const AUTH_SERVICE_URL = (process.env.AUTH_SERVICE_URL || "https://fresherai-auth.onrender.com").replace(/\/$/, "")
const RESUME_SERVICE_URL = (process.env.RESUME_SERVICE_URL || "https://fresherai-resume.onrender.com").replace(/\/$/, "")
const INTERVIEW_SERVICE_URL = (process.env.INTERVIEW_SERVICE_URL || "https://fresherai-interview.onrender.com").replace(/\/$/, "")
const ROADMAP_SERVICE_URL = (process.env.ROADMAP_SERVICE_URL || "https://fresherai-roadmap.onrender.com").replace(/\/$/, "")
const BILLING_SERVICE_URL = (process.env.BILLING_SERVICE_URL || "https://fresherai-billing.onrender.com").replace(/\/$/, "")

app.use("/api/auth" , proxy(AUTH_SERVICE_URL, {
    proxyReqBodyDecorator: (bodyContent, srcReq) => {
        return srcReq.body ? JSON.stringify(srcReq.body) : bodyContent
    },
    proxyErrorHandler: (err, res, next) => {
        console.error("Proxy error to Auth Service:", err.message)
        return res.status(503).json({
            success: false,
            message: "Auth service is starting up or temporarily unavailable. Please try again in 30 seconds."
        })
    }
}))
app.use("/api/resume" ,isAuth, proxyWithHeaders(RESUME_SERVICE_URL, "Resume Service"))
app.use("/api/interview",isAuth ,proxyWithHeaders(INTERVIEW_SERVICE_URL, "Interview Service"))
app.use("/api/roadmap",isAuth ,proxyWithHeaders(ROADMAP_SERVICE_URL, "Roadmap Service"))
app.use("/api/billing",isAuth ,proxyWithHeaders(BILLING_SERVICE_URL, "Billing Service"))
app.get("/api/me",isAuth,getCurrentUser)





app.listen(PORT , ()=>{
    console.log(`Gateway Started on ${PORT}`)
})