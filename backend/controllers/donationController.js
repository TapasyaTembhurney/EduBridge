const Donation = require("../models/Donation");

// @desc    Create a donation record/pledge
// @route   POST /api/donations
const createDonation = async (req, res, next) => {
  try {
    const donation = await Donation.create({ ...req.body, donor: req.user._id });
    res.status(201).json({ success: true, data: donation });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donations (filter by donor, child, status)
// @route   GET /api/donations
const getDonations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.donor) filter.donor = req.query.donor;
    if (req.query.child) filter.child = req.query.child;
    if (req.query.status) filter.status = req.query.status;

    const donations = await Donation.find(filter)
      .populate("donor", "name email")
      .populate("child", "name")
      .sort("-createdAt");

    const totalAmount = donations
      .filter((d) => d.type === "money")
      .reduce((sum, d) => sum + d.amount, 0);

    res.json({ success: true, count: donations.length, totalAmount, data: donations });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donation status
// @route   PUT /api/donations/:id
const updateDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!donation) return res.status(404).json({ success: false, message: "Donation not found" });
    res.json({ success: true, data: donation });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDonation, getDonations, updateDonation };
