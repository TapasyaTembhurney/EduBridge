const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    child: { type: mongoose.Schema.Types.ObjectId, ref: "Child", required: true },
    volunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    scheduledDate: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    mode: { type: String, enum: ["online", "in-person"], default: "online" },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled", "missed"],
      default: "scheduled",
    },
    notes: { type: String, maxlength: 1000 },
    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, maxlength: 500 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", sessionSchema);
