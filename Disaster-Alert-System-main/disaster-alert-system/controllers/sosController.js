import SOS from "../models/SOS.js";

/* ============================
   CREATE SOS
   ============================ */
export const createSOS = async (req, res) => {
  try {
    const { message, coords, locationName } = req.body;

    const sos = await SOS.create({
      user: req.user._id,
      message,
      coords,
      locationName,
      status: "Pending"
    });

    res.status(201).json(sos);
  } catch (err) {
    console.error("Error creating SOS:", err);
    res.status(500).json({ message: "Failed to create SOS" });
  }
};

/* ============================
   GET / LIST ALL SOS  
   (Your older 'listSOS' renamed for route compatibility)
   ============================ */
export const getSOS = async (req, res) => {
  try {
    const list = await SOS.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    res.json(list);
  } catch (err) {
    console.error("Error fetching SOS list:", err);
    res.status(500).json({ message: "Failed to fetch SOS" });
  }
};

/* ============================
   UPDATE SOS STATUS  
   (Kept same as your old file)
   ============================ */
export const updateSOSStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const sos = await SOS.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!sos) {
      return res.status(404).json({ message: "SOS not found" });
    }

    res.json(sos);
  } catch (err) {
    console.error("Error updating SOS:", err);
    res.status(500).json({ message: "Failed to update SOS" });
  }
};

/* ============================
   DELETE SOS  (NEW)
   ============================ */
export const deleteSOS = async (req, res) => {
  try {
    const { id } = req.params;

    const sos = await SOS.findById(id);
    if (!sos) {
      return res.status(404).json({ message: "SOS not found" });
    }

    await sos.deleteOne();

    res.json({ message: "SOS deleted successfully" });
  } catch (err) {
    console.error("Error deleting SOS:", err);
    res.status(500).json({ message: "Failed to delete SOS" });
  }
};
