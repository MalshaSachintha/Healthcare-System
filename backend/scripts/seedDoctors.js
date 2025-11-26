import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";

// Load .env and allow passing a MongoDB URI as the first CLI argument
dotenv.config();
if (process.argv[2]) {
  // allow: node scripts/seedDoctors.js <mongodb_uri>
  process.env.MONGODB_URI = process.argv[2];
}

const sampleDoctors = [
  {
    fullName: "Dr. Sarah Johnson",
    email: "sarah.johnson@metrohc.com",
    employeeId: "EMP1001",
    specialization: "Cardiology",
    qualification: "MD, Cardiology",
    licenseNumber: "LIC-CRD-2020-1001",
    phone: "+94 77 123 4567",
    hospital: "Metro General Hospital",
    consultationFee: 3500,
    availableSlots: [
      { day: "Monday", startTime: "09:00", endTime: "12:00" },
      { day: "Wednesday", startTime: "14:00", endTime: "17:00" },
    ],
  },
  {
    fullName: "Dr. Michael Chen",
    email: "michael.chen@metrohc.com",
    employeeId: "EMP1002",
    specialization: "Dermatology",
    qualification: "MBBS, MD (Dermatology)",
    licenseNumber: "LIC-DER-2019-2002",
    phone: "+94 77 234 5678",
    hospital: "City Medical Center",
    consultationFee: 3000,
    availableSlots: [
      { day: "Tuesday", startTime: "10:00", endTime: "13:00" },
      { day: "Thursday", startTime: "15:00", endTime: "18:00" },
    ],
  },
  {
    fullName: "Dr. Emily Davis",
    email: "emily.davis@metrohc.com",
    employeeId: "EMP1003",
    specialization: "Pediatrics",
    qualification: "MBBS, MD (Pediatrics)",
    licenseNumber: "LIC-PED-2021-3003",
    phone: "+94 77 345 6789",
    hospital: "Metro Children's Hospital",
    consultationFee: 2500,
    availableSlots: [
      { day: "Monday", startTime: "13:00", endTime: "16:00" },
      { day: "Friday", startTime: "09:00", endTime: "12:00" },
    ],
  },
  {
    fullName: "Dr. Nimal Perera",
    email: "nimal.perera@metrohc.com",
    employeeId: "EMP1004",
    specialization: "General Practice",
    qualification: "MBBS",
    licenseNumber: "LIC-GEN-2018-4004",
    phone: "+94 77 456 7890",
    hospital: "Suburban Clinic",
    consultationFee: 2000,
    availableSlots: [
      { day: "Wednesday", startTime: "09:00", endTime: "12:00" },
      { day: "Saturday", startTime: "10:00", endTime: "13:00" },
    ],
  },
];

const createDoctorAndUser = async (doc) => {
  // Ensure user exists
  let user = await User.findOne({ email: doc.email });
  if (!user) {
    const passwordHash = await bcrypt.hash("Doctor@123", 10);
    user = await User.create({
      fullName: doc.fullName,
      email: doc.email,
      passwordHash,
      role: "doctor",
    });
    console.log(`Created user for ${doc.fullName} -> ${user._id}`);
  }

  // Check for existing doctor by licenseNumber or employeeId
  const existing = await Doctor.findOne({
    $or: [{ licenseNumber: doc.licenseNumber }, { employeeId: doc.employeeId }],
  });
  if (existing) {
    console.log(
      `Doctor already exists: ${existing.fullName} (${existing.licenseNumber})`
    );
    return existing;
  }

  const newDoctor = await Doctor.create({
    userId: user._id,
    fullName: doc.fullName,
    employeeId: doc.employeeId,
    specialization: doc.specialization,
    qualification: doc.qualification,
    licenseNumber: doc.licenseNumber,
    phone: doc.phone,
    hospital: doc.hospital,
    consultationFee: doc.consultationFee,
    availableSlots: doc.availableSlots,
    dateOfJoining: new Date(),
  });

  console.log(
    `Created doctor: ${newDoctor.fullName} (${newDoctor.licenseNumber})`
  );
  return newDoctor;
};

const main = async () => {
  try {
    await connectDB();
    for (const doc of sampleDoctors) {
      await createDoctorAndUser(doc);
    }
    console.log("✅ Doctor sample data seeded.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
};

main();
