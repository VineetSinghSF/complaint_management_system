const express = require("express");
const {
  addComplaint,
  getAllComplaints,
  searchByLocation,
  getComplaint,
  updateComplaint,
  deleteComplaint,
} = require("../controllers/complaintController");
const protect = require("../middleware/authMiddleware");
const { validateComplaint } = require("../middleware/validate");

const router = express.Router();

// Search must be before /:id
router.get("/search", protect, searchByLocation);

router.post("/", protect, validateComplaint, addComplaint);
router.get("/", protect, getAllComplaints);
router.get("/:id", protect, getComplaint);
router.put("/:id", protect, updateComplaint);
router.delete("/:id", protect, deleteComplaint);

module.exports = router;