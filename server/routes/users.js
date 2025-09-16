const express = require("express");
const router = express.Router();
const pool = require("../db");
const verifyJWT = require("../middleware/verifyJWT");

// GET /api/users -- all users except current
router.get("/", verifyJWT, async (req, res) => {
  try {
    const result = await pool.query("SELECT id, username FROM users WHERE id != $1 ORDER BY username", [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
