const router = require("express").Router();
const auth = require("../middleware/auth");
const { compare } = require("../controllers/stats.controller");

router.get("/compare", auth, compare);

module.exports = router;
