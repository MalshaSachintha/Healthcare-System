import bcrypt from "bcryptjs";
import User from "./models/User.js";

const seedDemoUsers = async () => {
  const users = [
    {
      fullName: "Admin User",
      email: "admin@metrohc.com",
      password: "Admin@123",
      role: "admin",
    },
    {
      fullName: "Dr. Sarah Johnson",
      email: "sarah.johnson@metrohc.com",
      password: "Doctor@123",
      role: "doctor",
    },
    {
      fullName: "Emily Roberts",
      email: "emily.roberts@metrohc.com",
      password: "Staff@123",
      role: "staff",
    },
    {
      fullName: "John Doe",
      email: "john.doe@email.com",
      password: "Patient@123",
      role: "patient",
    },
  ];

  for (const user of users) {
    const existing = await User.findOne({ email: user.email });
    if (!existing) {
      const passwordHash = await bcrypt.hash(user.password, 10);
      await User.create({ ...user, passwordHash });
    }
  }

  console.log("✅ Demo users seeded");
};
