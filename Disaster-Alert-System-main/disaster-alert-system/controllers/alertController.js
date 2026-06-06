import Alert from "../models/Alert.js";

export const createAlert = async (req, res) => {
  try {
    const { type, location, coords, severity, description } = req.body;
    if (!coords || !coords.lat || !coords.lng) {
      return res.status(400).json({ message: "Coordinates are required" });
    }

    const alert = await Alert.create({
      type,
      location,
      coords,
      severity,
      description,
      postedBy: req.user ? req.user._id : null,
    });

    res.status(201).json(alert);
  } catch (err) {
    console.error("Error creating alert:", err.message);
    res.status(500).json({ message: "Failed to create alert" });
  }
};

export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ date: -1 });
    res.json(alerts);
  } catch (err) {
    console.error("Error fetching alerts:", err.message);
    res.status(500).json({ message: "Failed to fetch alerts" });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);
    if (!alert) return res.status(404).json({ message: "Alert not found" });
    res.json({ message: "Alert deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete alert" });
  }
};
