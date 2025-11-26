// models/HealthCard.js
import mongoose from "mongoose";

const healthCardSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    cardNumber: {
      type: String,
      required: true,
      unique: true,
    },
    qrCodeUrl: {
      type: String,
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    bloodType: {
      type: String,
      default: "O+",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
      // Set expiry to 5 years from issue date
      default: () => new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster lookups
healthCardSchema.index({ cardNumber: 1 });
healthCardSchema.index({ patientId: 1 });

const HealthCard = mongoose.model("HealthCard", healthCardSchema);
export default HealthCard;
