const mongoose = require("mongoose");

const childSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Child's name is required"], trim: true },
    age: { type: Number, required: true, min: 3, max: 18 },
    grade: { type: String, trim: true },
    guardianName: { type: String, required: true, trim: true },
    guardianPhone: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    familyIncomeLevel: {
      type: String,
      enum: ["low", "lower-middle", "middle"],
      default: "lower-middle",
    },
    subjectsNeeded: [{ type: String }],
    needsDescription: { type: String, maxlength: 1000 },
    status: {
      type: String,
      enum: ["pending", "matched", "in-progress", "completed"],
      default: "pending",
    },
    matchedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    photo: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Child", childSchema);
