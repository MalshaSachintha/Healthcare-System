import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "doctor", "staff", "patient"],
      default: "patient",
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
