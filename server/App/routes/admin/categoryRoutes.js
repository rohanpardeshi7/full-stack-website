const express = require("express");
const path = require("path");
const multer = require("multer");
const categoryController = require("../../controller/admin/categoryController");

const categoryRoute = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/category");
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage });

// Mounted under /admin/category
categoryRoute.post("/create", upload.single("image"), categoryController.create);
categoryRoute.get("/view", categoryController.view);
categoryRoute.get("/details/:id", categoryController.details);
categoryRoute.put("/update/:id", upload.single("image"), categoryController.put);
categoryRoute.delete("/delete/:id", categoryController.delete);
categoryRoute.post("/multidelete", categoryController.multiDelete);
categoryRoute.post("/changestatus", categoryController.changestatus);

module.exports = categoryRoute;