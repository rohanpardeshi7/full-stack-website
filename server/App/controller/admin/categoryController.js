const fs = require("fs");
const path = require("path");
const { createSlug } = require("../../config/helper");
const categoryModel = require("../../models/categoryModel");

const removeCategoryFile = (filename) => {
  if (!filename) return;
  const filePath = path.join(__dirname, "../../uploads/category", filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const categoryController = {
  // ------------------- CREATE CATEGORY -------------------
  create: async (req, res) => {
    const name = req.body.name?.trim();
    const order = Number(req.body.order);

    const insertobj = {
      name,
      order,
      slug: createSlug(name || ""),
    };

    if (req.file && req.file.filename) {
      insertobj.image = req.file.filename;
    }

    try {
      const checkSameCategory = await categoryModel.findOne({
        $or: [
          { name: new RegExp(`^${name}$`, "i") },
          { order },
        ],
      });

      if (checkSameCategory) {
        removeCategoryFile(req.file?.filename);

        const errorObj = {};
        if (checkSameCategory.name?.toLowerCase() === name?.toLowerCase()) {
          errorObj.name = "Category Name Already Exist";
        }
        if (checkSameCategory.order == order) {
          errorObj.order = "Category Order Number Already Exist";
        }

        return res.status(400).json({
          status: false,
          message: "Category Error",
          error: errorObj,
        });
      }

      const categoryRes = await categoryModel.create(insertobj);
      return res.status(200).json({
        status: true,
        message: "Category Added",
        categoryRes,
      });
    } catch (err) {
      removeCategoryFile(req.file?.filename);

      const errorObj = {};
      if (err.errors) {
        for (const key in err.errors) {
          errorObj[key] = err.errors[key].message;
        }
      } else {
        errorObj.system = err.message;
      }

      return res.status(500).json({
        status: false,
        message: "Category Error",
        error: errorObj,
      });
    }
  },

  // ------------------- VIEW CATEGORIES (WITH FILTER) -------------------
  view: async (req, res) => {
    try {
      const filter = {};

      if (req.query.name && req.query.name.trim()) {
        filter.name = new RegExp(req.query.name.trim(), "i");
      }

      if (req.query.status === "true" || req.query.status === "false") {
        filter.status = req.query.status === "true";
      }

      const data = await categoryModel.find(filter).sort({ order: 1, createdAt: -1 });

      let basePath =
        process.env.CATEGORYSTATICPATH ||
        "http://localhost:8000/uploads/category/";
      if (!basePath.endsWith("/")) {
        basePath += "/";
      }

      return res.status(200).json({
        status: true,
        path: basePath,
        message: "Category found",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  // ------------------- CATEGORY DETAILS -------------------
  details: async (req, res) => {
    try {
      const { id } = req.params;
      const data = await categoryModel.findById(id);

      if (!data) {
        return res.status(404).json({
          status: false,
          message: "Category not found",
        });
      }

      let basePath =
        process.env.CATEGORYSTATICPATH ||
        "http://localhost:8000/uploads/category/";
      if (!basePath.endsWith("/")) {
        basePath += "/";
      }

      return res.status(200).json({
        status: true,
        path: basePath,
        message: "Category details found",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  // ------------------- UPDATE CATEGORY -------------------
  put: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await categoryModel.findById(id);

      if (!existing) {
        removeCategoryFile(req.file?.filename);
        return res.status(404).json({
          status: false,
          message: "Category not found",
        });
      }

      const updateObj = { ...req.body };
      if (updateObj.name) {
        updateObj.name = updateObj.name.trim();
        updateObj.slug = createSlug(updateObj.name);
      }
      if (updateObj.order !== undefined) {
        updateObj.order = Number(updateObj.order);
      }

      if (req.file && req.file.filename) {
        updateObj.image = req.file.filename;
        removeCategoryFile(existing.image);
      }

      const updateRes = await categoryModel.updateOne(
        { _id: id },
        { $set: updateObj }
      );

      return res.status(200).json({
        status: true,
        message: "Category Updated",
        updateRes,
      });
    } catch (err) {
      removeCategoryFile(req.file?.filename);
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  // ------------------- SINGLE DELETE -------------------
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      const doc = await categoryModel.findById(id);

      if (!doc) {
        return res.status(404).json({
          status: false,
          message: "Category not found",
        });
      }

      removeCategoryFile(doc.image);
      const delRes = await categoryModel.deleteOne({ _id: id });

      return res.status(200).json({
        status: true,
        message: "Category Deleted",
        delRes,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  // ------------------- MULTI DELETE -------------------
  multiDelete: async (req, res) => {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          status: false,
          message: "No category IDs provided",
        });
      }

      const docs = await categoryModel.find({ _id: { $in: ids } }).select("image");
      docs.forEach((doc) => removeCategoryFile(doc.image));

      const delRes = await categoryModel.deleteMany({ _id: { $in: ids } });

      return res.status(200).json({
        status: true,
        message: "Selected categories deleted",
        delRes,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  // ------------------- CHANGE STATUS (BULK TOGGLE) -------------------
  changestatus: async (req, res) => {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          status: false,
          message: "No category IDs provided",
        });
      }

      const docs = await categoryModel.find({ _id: { $in: ids } }).select("_id status");

      await Promise.all(
        docs.map((doc) =>
          categoryModel.updateOne(
            { _id: doc._id },
            { $set: { status: !doc.status } }
          )
        )
      );

      return res.status(200).json({
        status: true,
        message: "Category status updated",
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },
};

module.exports = categoryController;