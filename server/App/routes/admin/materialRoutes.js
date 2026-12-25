const express = require("express");
const materialController = require("../../controller/admin/materialController");
const materialRoutes = express.Router();

materialRoutes.post("/create", materialController.create);
materialRoutes.get("/view", materialController.view);
materialRoutes.get("/details/:id", materialController.details);
materialRoutes.put("/update/:id", materialController.put);
materialRoutes.delete("/delete/:id", materialController.delete);
materialRoutes.post("/multidelete", materialController.multiDelete);
materialRoutes.post("/changestatus", materialController.changestatus);

module.exports = materialRoutes;