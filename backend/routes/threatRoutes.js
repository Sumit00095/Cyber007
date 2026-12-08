const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Threat = require("../models/Threat");

// GET all threats for the logged-in user
router.get("/", async (req, res) => {
  try {
    const threats = await Threat.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json(threats);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch threats",
      error: error.message,
    });
  }
});

// POST create a new threat
router.post("/", async (req, res) => {
  try {
    const { type, source, severity, description, detectedBy } = req.body;

    if (!type || !source || !severity || !description) {
      return res.status(400).json({
        message: "All threat fields are required",
      });
    }

    const allowedSeverity = ["Low", "Medium", "High", "Critical"];

    if (!allowedSeverity.includes(severity)) {
      return res.status(400).json({
        message: "Invalid severity level",
      });
    }

    const newThreat = await Threat.create({
      type,
      source,
      severity,
      description,
      detectedBy: detectedBy || "Manual Entry",
      userId: req.user.id,
    });

    res.status(201).json({
      message: "Threat created successfully",
      threat: newThreat,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create threat",
      error: error.message,
    });
  }
});

// PATCH update threat status
router.patch("/:id/status", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid threat ID" });
    }

    const { status } = req.body;

    const allowedStatus = ["Open", "Investigating", "Resolved"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Invalid threat status",
      });
    }

    const threat = await Threat.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      { status },
      { new: true, runValidators: true }
    );

    if (!threat) {
      return res.status(404).json({
        message: "Threat not found",
      });
    }

    res.status(200).json({
      message: "Threat status updated successfully",
      threat,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update threat status",
      error: error.message,
    });
  }
});

// DELETE a threat
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid threat ID" });
    }

    const threat = await Threat.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!threat) {
      return res.status(404).json({
        message: "Threat not found",
      });
    }

    res.status(200).json({
      message: "Threat deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete threat",
      error: error.message,
    });
  }
});

module.exports = router;