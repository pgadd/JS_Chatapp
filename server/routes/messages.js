const express = require("express");
const router = express.Router();
const pool = require("../db");
const verifyJWT = require("../middleware/verifyJWT");

// Get private messages between current user and :userId
router.get("/private/:userId", verifyJWT, async (req, res) => {
  const otherId = Number(req.params.userId);
  const me = req.user.id;
  try {
    const result = await pool.query(
      `SELECT pm.id, pm.sender_id, pm.receiver_id, pm.content, pm.created_at, u.username as sender_username
       FROM private_messages pm
       JOIN users u ON u.id = pm.sender_id
       WHERE (pm.sender_id=$1 AND pm.receiver_id=$2) OR (pm.sender_id=$2 AND pm.receiver_id=$1)
       ORDER BY pm.created_at ASC`,
      [me, otherId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Get messages for a group
router.get("/group/:groupId", verifyJWT, async (req, res) => {
  const groupId = Number(req.params.groupId);
  try {
    const result = await pool.query(
      `SELECT gm.id, gm.group_id, gm.sender_id, gm.content, gm.created_at, u.username as sender_username
       FROM group_messages gm
       JOIN users u ON u.id = gm.sender_id
       WHERE gm.group_id=$1
       ORDER BY gm.created_at ASC`,
      [groupId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
