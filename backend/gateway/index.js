import express from "express"
import dotenv from "dotenv"
dotenv.config()
import cors from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import { isAuth } from "./middleware/isAuth.js"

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

app.get("/version" , (req,res)=>{
    res.json({ version: "v2-fetch-proxy", timestamp: Date.now() })
})

const cleanServiceUrl = (envUrl, defaultPublicUrl) => {
    let url = envUrl || defaultPublicUrl
    url = url.replace(/\/$/, "")
    if (url.includes(":600") || url.includes(":1000")) {
        url = url.replace(/^https:\/\//, "http://")
    }
    return url
}

const AUTH_SERVICE_URL = cleanServiceUrl(process.env.AUTH_SERVICE_URL, "https://fresherai-auth.onrender.com")
const RESUME_SERVICE_URL = cleanServiceUrl(process.env.RESUME_SERVICE_URL, "https://fresherai-resume.onrender.com")
const INTERVIEW_SERVICE_URL = cleanServiceUrl(process.env.INTERVIEW_SERVICE_URL, "https://fresherai-interview.onrender.com")
const ROADMAP_SERVICE_URL = cleanServiceUrl(process.env.ROADMAP_SERVICE_URL, "https://fresherai-roadmap.onrender.com")
const BILLING_SERVICE_URL = cleanServiceUrl(process.env.BILLING_SERVICE_URL, "https://fresherai-billing.onrender.com")

const proxyTo = (targetBaseUrl, attachUserId = false) => async (req, res) => {
    try {
        const path = req.originalUrl.replace(/^\/api\/(auth|resume|interview|roadmap|billing)/, "") || "/"
        const targetUrl = targetBaseUrl + path
        const headers = {}

        if (req.headers["content-type"]) headers["content-type"] = req.headers["content-type"]
        if (req.headers.authorization) headers.authorization = req.headers.authorization
        if (req.headers.cookie) headers.cookie = req.headers.cookie
        if (attachUserId && req.user) headers["x-user-id"] = req.user.userId

        const options = {
            method: req.method,
            headers: headers,
            signal: AbortSignal.timeout(60000),
        }

        if (req.method !== "GET" && req.method !== "HEAD" && req.body) {
            options.body = JSON.stringify(req.body)
        }

        const response = await fetch(targetUrl, options)
        const text = await response.text()

        const setCookie = response.headers.get("set-cookie")
        if (setCookie) {
            res.setHeader("set-cookie", setCookie)
        }

        res.status(response.status)
        try {
            res.json(JSON.parse(text))
        } catch {
            res.send(text)
        }
    } catch (err) {
        console.error("Proxy error to " + targetBaseUrl + ":", err.message)
        res.status(503).json({
            success: false,
            message: "Target service is starting up or temporarily unavailable. Please retry in a few seconds.",
        })
    }
}

app.use("/api/auth", proxyTo(AUTH_SERVICE_URL))
app.use("/api/resume", isAuth, proxyTo(RESUME_SERVICE_URL, true))
app.use("/api/interview", isAuth, proxyTo(INTERVIEW_SERVICE_URL, true))
app.use("/api/roadmap", isAuth, proxyTo(ROADMAP_SERVICE_URL, true))
app.use("/api/billing", isAuth, proxyTo(BILLING_SERVICE_URL, true))
app.get("/api/me", isAuth, getCurrentUser)

app.listen(PORT , ()=>{
    console.log(`Gateway Started on ${PORT}`)
})