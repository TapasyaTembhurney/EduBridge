const Session = require("../models/Session");

// @desc    Create a tutoring session
// @route   POST /api/sessions
const createSession = async (req, res, next) => {
  try {
    const session = await Session.create({ ...req.body, volunteer: req.body.volunteer || req.user._id });
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sessions (optionally filter by child, volunteer, status)
// @route   GET /api/sessions
const getSessions = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.child) filter.child = req.query.child;
    if (req.query.volunteer) filter.volunteer = req.query.volunteer;
    if (req.query.status) filter.status = req.query.status;

    if (req.user.role !== "admin" && !req.query.child) {
      filter.volunteer = req.user._id;
    }

    const sessions = await Session.find(filter)
      .populate("child", "name age")
      .populate("volunteer", "name email")
      .sort("scheduledDate");

    res.json({ success: true, count: sessions.length, data: sessions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single session
// @route   GET /api/sessions/:id
const getSessionById = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate("child", "name age")
      .populate("volunteer", "name email");
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a session (reschedule, mark complete, add feedback)
// @route   PUT /api/sessions/:id
const updateSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a session
// @route   DELETE /api/sessions/:id
const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndDelete(req.params.id);
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json({ success: true, message: "Session deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSession, getSessions, getSessionById, updateSession, deleteSession };
