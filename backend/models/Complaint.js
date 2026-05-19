const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: [
      "Water Supply",
      "Electricity",
      "Roads",
      "Sanitation",
      "Healthcare",
      "Education",
      "Other",
    ],
  },
  location: { type: String, required: true },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Resolved", "Rejected"],
    default: "Pending",
  },
  aiAnalysis: {
    priority: { type: String, default: "" },
    department: { type: String, default: "" },
    autoResponse: { type: String, default: "" },
    summary: { type: String, default: "" },
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Complaint", ComplaintSchema);