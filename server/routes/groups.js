const express = require("express");
const router = express.Router();
const pool = require("../db");
const verifyJWT = require("../middleware/verifyJWT");

// Create group with name and memberIds (array)
router.post("/", verifyJWT, async (req, res) => {
  const { name, memberIds } = req.body;
  try {
    const result = await pool.query("INSERT INTO groups (name) VALUES ($1) RETURNING *", [name]);
    const group = result.rows[0];

    // add creator + provided members (avoid duplicates)
    const members = new Set(memberIds || []);
    members.add(req.user.id);

    const queries = [];
    for (const uid of members) {
      queries.push(pool.query("INSERT INTO group_members (group_id, user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [group.id, uid]));
    }
    await Promise.all(queries);

    res.json(group);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Join a group (current user)
router.post("/:groupId/join", verifyJWT, async (req, res) => {
  const groupId = req.params.groupId;
  try {
    await pool.query("INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [groupId, req.user.id]);
    res.send("Joined");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Get groups for current user
router.get("/", verifyJWT, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.id, g.name
       FROM groups g
       JOIN group_members gm ON gm.group_id = g.id
       WHERE gm.user_id = $1 AND gm.has_left = FALSE
       ORDER BY g.name`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Leave group (soft delete)
router.delete("/:groupId/leave", verifyJWT, async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user.id;

  try {
    // Mark this user as having left
    await pool.query(
      `UPDATE group_members
       SET has_left = TRUE, left_at = NOW()
       WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId]
    );

    // Check if any active members remain
    const { rows } = await pool.query(
      `SELECT COUNT(*) 
       FROM group_members
       WHERE group_id = $1 AND has_left = FALSE`,
      [groupId]
    );

    if (parseInt(rows[0].count, 10) === 0) {
      // If nobody is left, delete the group permanently
      await pool.query(`DELETE FROM groups WHERE id = $1`, [groupId]);
    }

    res.json({ success: true, message: "You left the group" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to leave group" });
  }
});


module.exports = router;
