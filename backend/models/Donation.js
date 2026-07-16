const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    child: { type: mongoose.Schema.Types.ObjectId, ref: "Child", default: null },
    type: { type: String, enum: ["money", "books", "stationery", "clothes", "other"], default: "money" },
    amount: { type: Number, default: 0 },
    description: { type: String, maxlength: 500 },
    status: { type: String, enum: ["pledged", "received", "delivered"], default: "pledged" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);
