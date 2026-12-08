const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Alert = require("../models/Alert");
const authMiddleware = require("../middleware/authMiddleware");

// ==========================================
// CREATE A NEW ALERT
// ==========================================
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, message, type, severity, threatId } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const alert = await Alert.create({
      title,
      message,
      type: type || "Security",
      severity: severity || "Medium",
      threatId: threatId || null,
      userId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Security alert created successfully",
      alert,
    });
  } catch (error) {
    console.error("Create alert error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create security alert",
    });
  }
});

// ==========================================
// GET ALL ALERTS FOR LOGGED-IN USER
// ==========================================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const alerts = await Alert.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      alerts,
    });
  } catch (error) {
    console.error("Fetch alerts error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch alerts",
    });
  }
});

// ==========================================
// GET UNREAD ALERT COUNT
// ==========================================
router.get("/unread-count", authMiddleware, async (req, res) => {
  try {
    const count = await Alert.countDocuments({
      userId: req.user.id,
      status: "Unread",
    });

    res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    console.error("Unread count error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to count unread alerts",
    });
  }
});

// ==========================================
// MARK ALL ALERTS AS READ
// ==========================================
router.patch("/mark-all-read", authMiddleware, async (req, res) => {
  try {
    await Alert.updateMany(
      {
        userId: req.user.id,
        status: "Unread",
      },
      {
        status: "Read",
      }
    );

    res.status(200).json({
      success: true,
      message: "All alerts marked as read",
    });
  } catch (error) {
    console.error("Mark all alerts read error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update alerts",
    });
  }
});

// ==========================================
// MARK ONE ALERT AS READ
// ==========================================
router.patch("/:id/read", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert ID",
      });
    }

    const alert = await Alert.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      {
        status: "Read",
      },
      {
        new: true,
      }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Alert marked as read",
      alert,
    });
  } catch (error) {
    console.error("Mark alert read error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update alert",
    });
  }
});

// ==========================================
// DELETE AN ALERT
// ==========================================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert ID",
      });
    }

    const alert = await Alert.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Alert deleted successfully",
    });
  } catch (error) {
    console.error("Delete alert error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete alert",
    });
  }
});

// ==========================================
// EXPORT ROUTER
// ==========================================
module.exports = router;