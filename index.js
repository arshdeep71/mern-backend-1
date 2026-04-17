import express from "express";
import path from "path";
import dotenv from "dotenv";
import expressLayouts from "express-ejs-layouts";
import dbConnect from "./config/db.js";
import session from "express-session";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import cookieParser from "cookie-parser";

// Route Imports
import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import authRouter from "./routes/authRoute.js";
import orderRouter from "./routes/orderRoute.js";
import { globalSearch } from "./controllers/searchController.js";
import { isAdmin } from "./middleware/auth.js";
import seedAdmin from "./config/seedAdmin.js";

dotenv.config();
const app = express();
app.set("trust proxy", 1);

// 1. Security & Core
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window`
  message: "Too many requests, please try again later"
});
app.use("/admin/login", limiter);
app.use("/users/login", limiter);
app.use("/users/signup", limiter);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow any localhost port in development, plus the configured FRONTEND_URL
    const allowed = [
      process.env.FRONTEND_URL || "http://localhost:5173",
      /^http:\/\/localhost:\d+$/,
      /\.vercel\.app$/, // Allow ALL vercel subdomains so preview links work!
      "null"
    ];
    // allow non-browser requests where origin is undefined
    if (!origin) return callback(null, true); 
    
    const ok = allowed.some((rule) =>
      rule instanceof RegExp ? rule.test(origin) : rule === origin
    );
    ok ? callback(null, true) : callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  optionsSuccessStatus: 200,
  credentials: true,
};
app.use(cors(corsOptions));

// 2. Parsers & Static Content
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use((req, res, next) => {
  if (req.body) req.body = mongoSanitize.sanitize(req.body, { replaceWith: '_' });
  next();
});
app.use(express.static("public"));

// 3. View Engine
app.set("view engine", "ejs");
app.set("views", "views");
app.use(expressLayouts);
app.set("layout", "layout");

import MongoStore from 'connect-mongo';

// 4. Session Configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secure_shop_key_2024",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI || "mongodb://localhost:27017/mern-app" }),
    cookie: { 
        secure: process.env.NODE_ENV === "production", // Must be true in production HTTPS
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    }
  }),
);

import orderModel from "./models/orderModel.js";

// Global view variables
app.use(async (req, res, next) => {
  res.locals.user = req.session.user;
  
  // Inject global notifications for Admin (Recent Orders)
  if (req.session.user?.role === "admin") {
    try {
        const notifications = await orderModel.find().sort({ createdAt: -1 }).limit(5);
        res.locals.notifications = notifications;
    } catch (err) {
        res.locals.notifications = [];
    }
  } else {
    res.locals.notifications = [];
  }
  next();
});

// 5. Routes
app.get("/admin/search", isAdmin, globalSearch);
app.get("/", (req, res) => {
  if (req.session.user) {
    res.redirect("/admin/dashboard");
  } else {
    res.redirect("/admin");
  }
});
app.use("/admin", authRouter);
app.use("/users", userRouter);
app.use("/products", productRouter);
app.use("/orders", orderRouter);

// --- UNIVERSAL IMAGE PROXY (Bypass CORS/Hotlinking Blocks) ---
import axios from "axios";
app.get("/proxy/image", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).send("No URL provided");
  try {
    const response = await axios.get(url, { 
      responseType: "arraybuffer",
      headers: { "User-Agent": "Mozilla/5.0" } // Mimic browser to avoid bot blocks
    });
    const contentType = response.headers["content-type"];
    res.set("Content-Type", contentType);
    res.send(response.data);
  } catch (err) {
    res.status(500).send("Failed to fetch image");
  }
});

// 6. Database & Server Start
import { createServer } from "http";
import { Server } from "socket.io";

const server = createServer(app);
export const io = new Server(server, {
  cors: corsOptions
});

import supportModel from "./models/supportModel.js";

io.on("connection", (socket) => {
  console.log("Client connected via Socket.io:", socket.id);
  
  socket.on("join_support", ({ email }) => {
    if (email) socket.join(email);
  });

  socket.on("admin_join_support", () => {
    socket.join("admin_support_room");
  });

  socket.on("send_support_msg", async (data) => {
    try {
      let chat = await supportModel.findOne({ userEmail: data.email, status: 'open' });
      if (!chat) {
        chat = await supportModel.create({
          userEmail: data.email,
          userName: data.name || data.email,
          topic: data.topic || "General Support",
          messages: []
        });
      }
      const newMessage = { sender: data.sender, text: data.text, createdAt: new Date() };
      chat.messages.push(newMessage);
      await chat.save();

      io.to(data.email).emit("receive_support_msg", { email: data.email, message: newMessage });
      io.to("admin_support_room").emit("receive_support_msg", { email: data.email, chat });
    } catch (err) {
      console.error("Support msg error:", err);
    }
  });

  socket.on("resolve_support", async ({ email }) => {
    try {
      await supportModel.findOneAndUpdate({ userEmail: email, status: 'open' }, { status: 'resolved' });
      io.to(email).emit("support_resolved");
      io.to("admin_support_room").emit("support_resolved", { email });
    } catch (err) {
      console.error("Resolve error:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const startServer = async () => {
  try {
    await dbConnect();
    await seedAdmin();
    const PORT = process.env.PORT || 8080;
    server.listen(PORT, () => console.log(`Backend Server with Socket.io Running on port ${PORT}`));
  } catch (error) {
    console.error("Critical Failure:", error);
  }
};

startServer();
