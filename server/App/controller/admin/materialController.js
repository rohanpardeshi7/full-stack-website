const { createSlug } = require("../../config/helper");
const materialModel = require("../../models/materialModel");

let materialController = {
    create: async (req, res) => {
        const { name, order } = req.body;
        const insertObj = {
            name: name?.trim(),
            order: Number(order),
            slug: createSlug(name || "")
        };

        try {
            const existing = await materialModel.findOne({
                $or: [
                    { name: new RegExp(`^${insertObj.name}$`, "i") },
                    { order: insertObj.order }
                ]
            });

            if (existing) {
                return res.send({
                    status: 0,
                    message: "Material name or order already exists"
                });
            }

            const materialRes = await materialModel.create(insertObj);
            res.send({
                status: true,
                message: "Material added",
                materialRes
            });
        } catch (err) {
            console.error("Database Error:", err.message);
            res.status(500).send({
                status: false,
                message: "Material error",
                errorDetails: err.message
            });
        }
    },

    view: async (req, res) => {
        try {
            const filter = {};
            if (req.query.name && req.query.name.trim()) {
                filter.name = new RegExp(req.query.name.trim(), "i");
            }
            if (req.query.status === "true" || req.query.status === "false") {
                filter.status = req.query.status === "true";
            }

            const data = await materialModel.find(filter).sort({ order: 1, createdAt: -1 });
            res.send({
                status: true,
                message: "Material viewed",
                data
            });
        } catch (err) {
            res.status(500).send({
                status: false,
                message: err.message
            });
        }
    },

    details: async (req, res) => {
        try {
            const { id } = req.params;
            const data = await materialModel.findById(id);
            if (!data) {
                return res.status(404).send({ status: false, message: "Material not found" });
            }
            res.send({ status: true, message: "Material details found", data });
        } catch (err) {
            res.status(500).send({ status: false, message: err.message });
        }
    },

    put: async (req, res) => {
        try {
            const { id } = req.params;
            const updateData = { ...req.body };
            if (updateData.name) {
                updateData.slug = createSlug(updateData.name);
            }
            const updateRes = await materialModel.updateOne({ _id: id }, { $set: updateData });
            res.send({
                status: true,
                message: "Material updated",
                updateRes
            });
        } catch (err) {
            res.status(500).send({ status: false, message: err.message });
        }
    },

    delete: async (req, res) => {
        try {
            const { id } = req.params;
            const delRes = await materialModel.deleteOne({ _id: id });
            res.send({
                status: true,
                message: "Material deleted",
                delRes
            });
        } catch (err) {
            res.status(500).send({ status: false, message: err.message });
        }
    },

    multiDelete: async (req, res) => {
        try {
            const { ids } = req.body;
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).send({ status: false, message: "No IDs provided" });
            }

            const delRes = await materialModel.deleteMany({ _id: { $in: ids } });
            res.send({
                status: true,
                message: "Selected materials deleted",
                delRes
            });
        } catch (err) {
            res.status(500).send({ status: false, message: err.message });
        }
    },

    changestatus: async (req, res) => {
        try {
            const { ids } = req.body;
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).send({ status: false, message: "No IDs provided" });
            }

            const docs = await materialModel.find({ _id: { $in: ids } }).select("_id status");
            await Promise.all(
                docs.map((doc) =>
                    materialModel.updateOne({ _id: doc._id }, { $set: { status: !doc.status } })
                )
            );

            res.send({
                status: true,
                message: "Material status updated"
            });
        } catch (err) {
            res.status(500).send({ status: false, message: err.message });
        }
    }
};

module.exports = materialController;