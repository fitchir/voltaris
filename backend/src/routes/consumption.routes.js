const router = require("express").Router();
const auth = require("../middleware/auth");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const {
  listEnergyTypes,
  createConsumption,
  getConsumptions,
} = require("../controllers/consumption.controller");

const { importCsv } = require("../controllers/import.controller");

router.get("/energy-types", listEnergyTypes);
router.post("/", auth, createConsumption);
router.get("/", auth, getConsumptions);

router.post("/import-csv", auth, upload.single("file"), importCsv);

module.exports = router;
