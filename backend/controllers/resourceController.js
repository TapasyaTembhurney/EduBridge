const Resource = require("../models/Resource");
const cloudinary = require("../config/cloudinary");

// ==========================================
// GET ALL RESOURCES
// ==========================================
const getResources = async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(resources);
  } catch (error) {
    console.error("Get resources error:", error);

    res.status(500).json({
      message: "Failed to fetch resources",
      error: error.message,
    });
  }
};

// ==========================================
// GET RESOURCE BY ID
// ==========================================
const getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id).populate(
      "uploadedBy",
      "name email"
    );

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found",
      });
    }

    res.status(200).json(resource);
  } catch (error) {
    console.error("Get resource error:", error);

    res.status(500).json({
      message: "Failed to fetch resource",
      error: error.message,
    });
  }
};

// ==========================================
// UPLOAD RESOURCE
// ==========================================

const uploadResource = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a file",
      });
    }

    const fileUrl = req.file.path;
    const fileType = req.file.mimetype;

    let downloadUrl = fileUrl;

    // Generate correct download URL
    if (fileType === "application/pdf" ||
        fileType.startsWith("image/")) {

      downloadUrl = fileUrl.replace(
        "/upload/",
        "/upload/fl_attachment/"
      );

    } else {
      downloadUrl = fileUrl.replace(
        "/raw/upload/",
        "/raw/upload/fl_attachment/"
      );
    }

    const resource = await Resource.create({
      title: req.body.title,
      description: req.body.description,
      subject: req.body.subject,
      gradeLevel: req.body.gradeLevel,

      fileUrl,
      downloadUrl,
      fileType,

      publicId: req.file.filename,

      uploadedBy: req.user._id,
    });

    res.status(201).json({
      message: "Resource uploaded successfully",
      resource,
    });

  } catch (error) {
    console.error("Upload resource error:", error);

    res.status(500).json({
      message: "Failed to upload resource",
      error: error.message,
    });
  }
};


// ==========================================
// DELETE RESOURCE
// ==========================================
const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found",
      });
    }

    await Resource.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Resource deleted successfully",
    });
  } catch (error) {
    console.error("Delete resource error:", error);

    res.status(500).json({
      message: "Failed to delete resource",
      error: error.message,
    });
  }
};

module.exports = {
  uploadResource,
  getResources,
  getResourceById,
  deleteResource,
};