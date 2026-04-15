import express from "express";
import morgan from "morgan";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import authRouter from "./routes/auth.routes.js";
import postRouter from "./routes/post.routes.js";
import commentRouter from "./routes/comment.routes.js";
import userRouter from "./routes/user.routes.js";
import paymobRoutes from "./routes/paymob.routes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/ErrorHandler.js";
import cookieParser from "cookie-parser";

const app = express();

// Get current directory for serving static files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:4200", // Allow frontend URL
  credentials: true, // Allow cookies and credentials
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(morgan("dev"));

// Capture raw body for webhook verification (must be before express.json)
app.use((req, res, next) => {
  if (req.path === "/api/paymob/webhook") {
    let rawBody = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      rawBody += chunk;
    });
    req.on("end", () => {
      req.rawBody = rawBody;
      console.log("Webhook raw body captured:", rawBody);
      if (rawBody) {
        try {
          req.body = JSON.parse(rawBody);
          console.log("Parsed webhook body:", req.body);
        } catch (e) {
          console.error("Failed to parse webhook body:", e.message);
          req.body = {};
        }
      } else {
        console.warn("Webhook raw body is empty");
        req.body = {};
      }
      next();
    });
  } else {
    next();
  }
});

// Parse JSON bodies for other routes
app.use(express.json());
app.use(cookieParser());

// Serve uploaded files as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/account", authRouter);
app.use("/posts", postRouter);
app.use("/comments", commentRouter);
app.use("/users", userRouter);
app.use("/api/paymob", paymobRoutes);

app.use("/", notFound);
app.use(errorHandler);
export default app;
