import express from "express";
import { Readable } from "stream";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { getCurrentUser } from "./controllers/user.controller.js";
import { isAuth } from "./middleware/isAuth.js";

const app = express();

// Skip express.json() for multipart/form-data requests (file uploads)
// so the raw body stream stays intact for proxying
app.use((req, res, next) => {
  if (req.headers["content-type"]?.startsWith("multipart/form-data")) {
    return next();
  }
  express.json()(req, res, next);
});

const allowedOrigins = [
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
  "https://frontend-eta-orpin-74.vercel.app",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin.replace(/\/$/, "")) ||
        process.env.NODE_ENV !== "production"
      ) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  }),
);

app.use(morgan("dev"));
app.use(cookieParser());

const PORT = process.env.PORT || 6000;

app.get("/", (req, res) => {
  res.send("Hello from Gateway");
});

app.get("/version", (req, res) => {
  res.json({ version: "v2-fetch-proxy", timestamp: Date.now() });
});

const normalizeServiceUrl = (envVal, fallbackUrl) => {
  let urlStr = (envVal || "").trim();
  if (!urlStr) return fallbackUrl;

  if (!/^https?:\/\//i.test(urlStr)) {
    urlStr = "https://" + urlStr;
  }

  const hostPart = urlStr.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0];
  if (!hostPart.includes(".") && hostPart !== "localhost") {
    urlStr = urlStr.replace(hostPart, hostPart + ".onrender.com");
  }

  return urlStr.replace(/\/+$/, "");
};

const AUTH_SERVICE_URL = normalizeServiceUrl(
  process.env.AUTH_SERVICE_URL,
  "https://fresherai-auth.onrender.com",
);
const RESUME_SERVICE_URL = normalizeServiceUrl(
  process.env.RESUME_SERVICE_URL,
  "https://fresherai-resume.onrender.com",
);
const INTERVIEW_SERVICE_URL = normalizeServiceUrl(
  process.env.INTERVIEW_SERVICE_URL,
  "https://fresherai-interview.onrender.com",
);
const ROADMAP_SERVICE_URL = normalizeServiceUrl(
  process.env.ROADMAP_SERVICE_URL,
  "https://fresherai-roadmap.onrender.com",
);
const BILLING_SERVICE_URL = normalizeServiceUrl(
  process.env.BILLING_SERVICE_URL,
  "https://fresherai-billing.onrender.com",
);

const proxyTo =
  (targetBaseUrl, attachUserId = false) =>
  async (req, res) => {
    try {
      const path =
        req.originalUrl.replace(
          /^\/api\/(auth|resume|interview|roadmap|billing)/,
          "",
        ) || "/";
      const targetUrl = targetBaseUrl + path;
      const isMultipart = req.headers["content-type"]?.startsWith(
        "multipart/form-data",
      );
      const headers = {};
      headers["content-type"] = isMultipart
        ? req.headers["content-type"]
        : "application/json";
      if (req.headers.authorization)
        headers.authorization = req.headers.authorization;
      if (req.headers.cookie) headers.cookie = req.headers.cookie;
      if (attachUserId && req.user) headers["x-user-id"] = req.user.userId;
      // Forward content-length for multipart so the downstream service
      // knows the full size of the upload
      if (isMultipart && req.headers["content-length"]) {
        headers["content-length"] = req.headers["content-length"];
      }

      // Use a longer timeout for file uploads (AI analysis can take time)
      const timeoutMs = isMultipart ? 120000 : 60000;

      const options = {
        method: req.method,
        headers: headers,
        duplex: "half",
        signal: AbortSignal.timeout(timeoutMs),
      };

      if (req.method !== "GET" && req.method !== "HEAD") {
        if (isMultipart) {
          // Convert the Node.js IncomingMessage readable stream into a
          // web ReadableStream that fetch() can consume properly
          options.body = Readable.toWeb(req);
        } else {
          options.body = JSON.stringify(req.body || {});
        }
      }

      const response = await fetch(targetUrl, options);
      const text = await response.text();

      const setCookie = response.headers.get("set-cookie");
      if (setCookie) {
        res.setHeader("set-cookie", setCookie);
      }

      res.status(response.status);
      try {
        res.json(JSON.parse(text));
      } catch {
        res.send(text);
      }
    } catch (err) {
      console.error("Proxy error to " + targetBaseUrl + ":", err.message);
      res.status(503).json({
        success: false,
        message: "Proxy error to " + targetBaseUrl + ": " + err.message,
      });
    }
  };

app.use("/api/auth", proxyTo(AUTH_SERVICE_URL));
app.use("/api/resume", isAuth, proxyTo(RESUME_SERVICE_URL, true));
app.use("/api/interview", isAuth, proxyTo(INTERVIEW_SERVICE_URL, true));
app.use("/api/roadmap", isAuth, proxyTo(ROADMAP_SERVICE_URL, true));
app.use("/api/billing", isAuth, proxyTo(BILLING_SERVICE_URL, true));
app.get("/api/me", isAuth, getCurrentUser);

app.listen(PORT, () => {
  console.log(`Gateway Started on ${PORT}`);
});
