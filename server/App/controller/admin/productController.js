const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { createSlug } = require("../../config/helper");
const categoryModel = require("../../models/categoryModel");
const colorModel = require("../../models/colorModel");
const materialModel = require("../../models/materialModel");
const productModel = require("../../models/productModel");
const subCategoryModel = require("../../models/subCategoryModel");
const subSubCategoryModel = require("../../models/subSubCategoryModel");

const removeProductFile = (filename) => {
  if (!filename) return;
  const filePath = path.join(__dirname, "../../uploads/product", filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const cleanupProductMedia = (doc) => {
  if (!doc) return;
  removeProductFile(doc.image);
  removeProductFile(doc.backImage);
  if (Array.isArray(doc.gallery)) {
    doc.gallery.forEach((img) => removeProductFile(img));
  }
};

const cleanupUploadedFiles = (files) => {
  if (!files) return;
  if (files.image?.[0]?.filename) removeProductFile(files.image[0].filename);
  if (files.backImage?.[0]?.filename) removeProductFile(files.backImage[0].filename);
  if (Array.isArray(files.gallery)) {
    files.gallery.forEach((file) => removeProductFile(file.filename));
  }
};

const productController = {
  create: async (req, res) => {
    const insertObj = { ...req.body };

    if (req.files) {
      if (req.files.image?.[0]) insertObj.image = req.files.image[0].filename;
      if (req.files.backImage?.[0]) insertObj.backImage = req.files.backImage[0].filename;
      if (req.files.gallery?.length) {
        insertObj.gallery = req.files.gallery.map((obj) => obj.filename);
      }
    }

    if (insertObj.name) {
      insertObj.name = insertObj.name.trim();
      insertObj.slug = createSlug(insertObj.name);
    }

    const orderNum = Number(insertObj.order);
    const hasValidOrder = Number.isFinite(orderNum);
    if (hasValidOrder) insertObj.order = orderNum;

    try {
      const orConditions = [];
      if (insertObj.name) {
        orConditions.push({ name: new RegExp(`^${insertObj.name}$`, "i") });
      }
      if (hasValidOrder) {
        orConditions.push({ order: orderNum });
      }

      if (orConditions.length > 0) {
        const checkProduct = await productModel.findOne({ $or: orConditions });
        if (checkProduct) {
          cleanupUploadedFiles(req.files);
          const errorObj = {};
          if (
            checkProduct.name &&
            insertObj.name &&
            checkProduct.name.toLowerCase() === insertObj.name.toLowerCase()
          ) {
            errorObj.name = "Product Name Already Exists";
          }
          if (hasValidOrder && checkProduct.order === orderNum) {
            errorObj.order = "Product Order Number Already Exists";
          }

          return res.status(400).json({
            status: false,
            message: "Duplicate Product Error",
            error: errorObj,
          });
        }
      }

      const ProductRes = await productModel.create(insertObj);
      return res.status(200).json({
        status: true,
        message: "Product Added Successfully",
        ProductRes,
      });
    } catch (err) {
      cleanupUploadedFiles(req.files);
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
        message: "Product Error",
        error: errorObj,
      });
    }
  },

  view: async (req, res) => {
    try {
      const filter = {};
      if (req.query.name?.trim()) {
        filter.name = new RegExp(req.query.name.trim(), "i");
      }
      if (req.query.status === "true" || req.query.status === "false") {
        filter.status = req.query.status === "true";
      }
      if (req.query.productType?.trim()) {
        filter.productType = req.query.productType.trim();
      }

      const data = await productModel
        .find(filter)
        .populate("parant", "name")
        .populate("subCategory", "name")
        .populate("subSubCategory", "name")
        .populate("colors", "name")
        .populate("materials", "name")
        .sort({ order: 1, createdAt: -1 });

      let basePath =
        process.env.PRODUCTSTATICPATH ||
        "http://localhost:8000/uploads/product/";
      if (!basePath.endsWith("/")) basePath += "/";

      return res.status(200).json({
        status: true,
        path: basePath,
        message: "Product found",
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

  details: async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ status: false, message: "Invalid product ID" });
      }

      const data = await productModel
        .findOne({ _id: id })
        .populate("parant", "name")
        .populate("subCategory", "name")
        .populate("subSubCategory", "name")
        .populate("colors", "name")
        .populate("materials", "name");

      if (!data) {
        return res.status(404).json({ status: false, message: "Product not found" });
      }

      let basePath =
        process.env.PRODUCTSTATICPATH ||
        "http://localhost:8000/uploads/product/";
      if (!basePath.endsWith("/")) basePath += "/";

      return res.status(200).json({
        status: true,
        path: basePath,
        message: "Product found",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Error fetching product details",
        error: err.message,
      });
    }
  },

  parant: async (req, res) => {
    try {
      const data = await categoryModel.find({ status: true }).select("name");
      return res.status(200).json({ status: true, data, message: "Product Category Data found" });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  },

  subCategory: async (req, res) => {
    try {
      const { parantID } = req.params;
      const data = await subCategoryModel.find({ parant: parantID, status: true }).select("name");
      return res.status(200).json({ status: true, message: "Product SubCategory Data Found", data });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  },

  subSubCategory: async (req, res) => {
    try {
      const { parantID } = req.params;
      const data = await subSubCategoryModel.find({ subCategory: parantID, status: true }).select("name");
      return res.status(200).json({ status: true, message: "Product subSubCategory Data Found", data });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  },

  color: async (req, res) => {
    try {
      const data = await colorModel.find({ status: true }).select("name");
      return res.status(200).json({ status: true, message: "color found", data });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  },

  material: async (req, res) => {
    try {
      const data = await materialModel.find({ status: true }).select("name");
      return res.status(200).json({ status: true, message: "material found", data });
    } catch (err) {
      return res.status(500).json({ status: false, error: err.message });
    }
  },

  update: async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({ status: false, message: "Invalid product ID" });
      }

      const existing = await productModel.findById(id);
      if (!existing) {
        cleanupUploadedFiles(req.files);
        return res.status(404).json({ status: false, message: "Product not found" });
      }

      const updateObj = { ...req.body };

      if (req.files?.image?.[0]) {
        updateObj.image = req.files.image[0].filename;
        removeProductFile(existing.image);
      }
      if (req.files?.backImage?.[0]) {
        updateObj.backImage = req.files.backImage[0].filename;
        removeProductFile(existing.backImage);
      }
      if (req.files?.gallery?.length) {
        updateObj.gallery = req.files.gallery.map((obj) => obj.filename);
        if (Array.isArray(existing.gallery)) {
          existing.gallery.forEach((img) => removeProductFile(img));
        }
      }

      if (updateObj.name) {
        updateObj.name = updateObj.name.trim();
        updateObj.slug = createSlug(updateObj.name);
      }

      const orderNum = Number(updateObj.order);
      const hasValidOrder = updateObj.order !== undefined && updateObj.order !== "" && Number.isFinite(orderNum);
      if (hasValidOrder) updateObj.order = orderNum;

      const orConditions = [];
      if (updateObj.name) {
        orConditions.push({ name: new RegExp(`^${updateObj.name}$`, "i") });
      }
      if (hasValidOrder) {
        orConditions.push({ order: orderNum });
      }

      if (orConditions.length > 0) {
        const checkProduct = await productModel.findOne({
          _id: { $ne: id },
          $or: orConditions,
        });

        if (checkProduct) {
          const errorObj = {};
          if (
            checkProduct.name &&
            updateObj.name &&
            checkProduct.name.toLowerCase() === updateObj.name.toLowerCase()
          ) {
            errorObj.name = "Product Name Already Exists";
          }
          if (hasValidOrder && checkProduct.order === orderNum) {
            errorObj.order = "Product Order Number Already Exists";
          }
          return res.status(400).json({
            status: false,
            message: "Duplicate Product Error",
            error: errorObj,
          });
        }
      }

      const updatedProduct = await productModel.findByIdAndUpdate(
        id,
        { $set: updateObj },
        { new: true }
      );

      return res.status(200).json({
        status: true,
        message: "Product Updated Successfully",
        data: updatedProduct,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  delete: async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ status: false, message: "Invalid product ID" });
      }

      const deletedProduct = await productModel.findByIdAndDelete(id);
      if (!deletedProduct) {
        return res.status(404).json({ status: false, message: "Product not found" });
      }

      cleanupProductMedia(deletedProduct);

      return res.status(200).json({
        status: true,
        message: "Product Deleted Successfully",
        data: deletedProduct,
      });
    } catch (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
  },

  multiDelete: async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ status: false, message: "No product IDs provided" });
      }

      const validIds = ids.filter((id) => mongoose.isValidObjectId(id));
      if (validIds.length === 0) {
        return res.status(400).json({ status: false, message: "Invalid product IDs provided" });
      }

      const docs = await productModel.find({ _id: { $in: validIds } });
      docs.forEach((doc) => cleanupProductMedia(doc));

      const delRes = await productModel.deleteMany({ _id: { $in: validIds } });
      return res.status(200).json({
        status: true,
        message: "Selected products deleted",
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

  changestatus: async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ status: false, message: "No product IDs provided" });
      }

      const validIds = ids.filter((id) => mongoose.isValidObjectId(id));
      if (validIds.length === 0) {
        return res.status(400).json({ status: false, message: "Invalid product IDs provided" });
      }

      const docs = await productModel.find({ _id: { $in: validIds } }).select("_id status");
      await Promise.all(
        docs.map((doc) =>
          productModel.updateOne({ _id: doc._id }, { $set: { status: !doc.status } })
        )
      );

      return res.status(200).json({
        status: true,
        message: "Product status updated",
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

module.exports = productController;