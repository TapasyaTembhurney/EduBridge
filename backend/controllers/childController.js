const Child = require("../models/Child");
const User = require("../models/User");

// @desc    Register a new child needing help
// @route   POST /api/children
const registerChild = async (req, res, next) => {
  try {
    const child = await Child.create({ ...req.body, registeredBy: req.user._id });
    res.status(201).json({ success: true, data: child });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all children (with optional filters: status, subject)
// @route   GET /api/children
const getChildren = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.subject) filter.subjectsNeeded = req.query.subject;

    const children = await Child.find(filter)
      .populate("matchedVolunteer", "name email")
      .sort("-createdAt");

    res.json({ success: true, count: children.length, data: children });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single child
// @route   GET /api/children/:id
const getChildById = async (req, res, next) => {
  try {
    const child = await Child.findById(req.params.id).populate("matchedVolunteer", "name email phone");
    if (!child) return res.status(404).json({ success: false, message: "Child not found" });
    res.json({ success: true, data: child });
  } catch (error) {
    next(error);
  }
};

// @desc    Update child record
// @route   PUT /api/children/:id
const updateChild = async (req, res, next) => {
  try {
    const child = await Child.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!child) return res.status(404).json({ success: false, message: "Child not found" });
    res.json({ success: true, data: child });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a child record
// @route   DELETE /api/children/:id
const deleteChild = async (req, res, next) => {
  try {
    const child = await Child.findByIdAndDelete(req.params.id);
    if (!child) return res.status(404).json({ success: false, message: "Child not found" });
    res.json({ success: true, message: "Child record deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc    Match a volunteer to a child
// @route   POST /api/children/:id/match
const matchVolunteer = async (req, res, next) => {
  try {
    const { volunteerId } = req.body;
    const child = await Child.findById(req.params.id);
    if (!child) return res.status(404).json({ success: false, message: "Child not found" });

    const volunteer = await User.findById(volunteerId);
    if (!volunteer) return res.status(404).json({ success: false, message: "Volunteer not found" });

    child.matchedVolunteer = volunteer._id;
    child.status = "matched";
    await child.save();

    if (!volunteer.matchedChildren.includes(child._id)) {
      volunteer.matchedChildren.push(child._id);
      await volunteer.save();
    }

    res.json({ success: true, data: child });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerChild,
  getChildren,
  getChildById,
  updateChild,
  deleteChild,
  matchVolunteer,
};
