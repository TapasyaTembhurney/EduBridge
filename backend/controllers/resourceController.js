const Resource = require("../models/Resource");

// @desc    Upload a new resource (file/PDF)
// @route   POST /api/resources
const uploadResource = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please attach a file" });
    }

    const resource = await Resource.create({
      title: req.body.title,
      description: req.body.description,
      subject: req.body.subject,
      gradeLevel: req.body.gradeLevel,
      fileUrl: req.file.path,
      fileType: req.file.mimetype,
      publicId: req.file.filename,
      uploadedBy: req.user._id,
    });

    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all resources (optional filter by subject/gradeLevel)
// @route   GET /api/resources
const getResources = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.gradeLevel) filter.gradeLevel = req.query.gradeLevel;

    const resources = await Resource.find(filter)
      .populate("uploadedBy", "name")
      .sort("-createdAt");

    res.json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single resource + increment download count
// @route   GET /api/resources/:id
const getResourceById = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    ).populate("uploadedBy", "name");
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a resource
// @route   DELETE /api/resources/:id
const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, message: "Resource deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadResource, getResources, getResourceById, deleteResource };
