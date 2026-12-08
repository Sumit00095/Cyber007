const mongoose = require("mongoose");

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;
  const localFallbackUri =
    process.env.LOCAL_MONGO_URI || "mongodb://127.0.0.1:27017/cybershield";

  if (primaryUri) {
    try {
      await mongoose.connect(primaryUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log("MongoDB Connected Successfully!");
      return;
    } catch (error) {
      console.error("Primary MongoDB Connection Error:", error.message);
      if (process.env.NODE_ENV === "production") {
        process.exit(1);
      }
      console.warn("Attempting local MongoDB fallback at", localFallbackUri);
    }
  }

  try {
    await mongoose.connect(localFallbackUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log("Connected to Local MongoDB fallback:", localFallbackUri);
  } catch (fallbackError) {
    console.error("Local MongoDB Connection Error:", fallbackError.message);
    process.exit(1);
  }
};

module.exports = connectDB;
