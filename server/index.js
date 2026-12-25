const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const adminRoutes = require("./App/routes/adminRoutes");
const webRoutes = require("./App/routes/webRoutes");
const dbConnection = require("./App/config/dbConnection");
const adminModel = require("./App/models/adminModel");

const app = express();
const saltRounds = 10;

// Render / Cloudflare proxy headers
app.set("trust proxy", 1);

// 1. CORS (preflight OPTIONS + PATCH included via cors middleware)
const allowedOrigins = [
  "http://localhost:5173",
  "https://full-stack-website-bice.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// 2. Body Parsers (JSON & Form Data)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Static Files + ensure upload directories exist
const uploadFolders = [
  "category",
  "subCategory",
  "subSubCategory",
  "product",
];
uploadFolders.forEach((folder) => {
  const dirPath = path.join(__dirname, "uploads", folder);
  fs.mkdirSync(dirPath, { recursive: true });
  app.use(`/uploads/${folder}`, express.static(dirPath));
});

// 4. Health Check (useful for Render uptime checks)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// 5. Routes
app.use("/admin", adminRoutes);
app.use("/web", webRoutes);

// 6. 404 Handler
app.use((req, res) => {
  res.status(404).json({
    status: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// 7. Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(err.status || 500).json({
    status: false,
    message: err.message || "Internal Server Error",
  });
});

// 8. Server Initialization
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  try {
    await dbConnection();
    console.log(`Server running on port ${PORT}`);

    const existingAdmin = await adminModel.findOne();
    if (!existingAdmin && process.env.ADMINMAIL && process.env.ADMINPASSWORD) {
      const hash = bcrypt.hashSync(process.env.ADMINPASSWORD, saltRounds);
      await adminModel.create({
        email: process.env.ADMINMAIL,
        password: hash,
      });
      console.log("Default admin created");
    }
  } catch (error) {
    console.error("Connection error:", error.message);
  }
});