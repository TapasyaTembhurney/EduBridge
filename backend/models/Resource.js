
const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      maxlength: 1000,
    },

    subject: String,
    gradeLevel: String,

    fileUrl: {
      type: String,
      required: true,
    },

    downloadUrl: {
      type: String,
    },

    fileType: String,
    publicId: String,

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    downloads: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
