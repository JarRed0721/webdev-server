import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import Lab6 from "./Lab6/index";
import Kambaz from "./Kambaz/index";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
mongoose.connect(CONNECTION_STRING).catch((error) => {
  console.error("MongoDB connection failed:", error.message);
});

const allowedOrigins = [
  ...(process.env.CLIENT_URL || "http://localhost:3000").split(","),
  "http://localhost:3000",
].map((origin) => origin.trim().replace(/\/$/, ""));

const app = express();
app.set("trust proxy", 1);
app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  }),
);
const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}
app.use(session(sessionOptions));
app.use(express.json());
Lab5(app);
Lab6(app);
Kambaz(app);
Hello(app);
app.listen(process.env.PORT || 4000);
