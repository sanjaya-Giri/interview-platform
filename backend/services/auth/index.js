import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import { connectDb } from "./configs/db.js";

import authRouter from "./routes/auth.route.js";

import dns from "dns"
dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
])
const app = express();

app.use(express.json());

app.use(cookieParser());

const PORT = process.env.PORT || 6001

app.use("/",authRouter);



app.listen(PORT,() => {
    console.log( `Auth Service Started on ${PORT}`);
    connectDb()
  }
);