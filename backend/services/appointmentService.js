// services/appointmentService.js
import Appointment from "../models/Appointment.js";

class AppointmentService {
  async isTimeSlotAvailable(doctorId, date, time) {
    const existing = await Appointment.findOne({
      doctorId,
      appointmentDate: date,
      appointmentTime: time,
      status: { $ne: "cancelled" },
    });
    return !existing;
  }

  async createAppointment(data) {
    const {
      doctorId,
      appointmentDate,
      appointmentTime,
      patientId,
      reason,
      consultationFee,
    } = data;

    // Check availability first
    const available = await this.isTimeSlotAvailable(
      doctorId,
      appointmentDate,
      appointmentTime
    );
    if (!available) throw new Error("This time slot is already booked.");

    // Create new appointment
    const appointment = await Appointment.create({
      doctorId,
      patientId,
      appointmentDate,
      appointmentTime,
      reason,
      payment: { amount: consultationFee, status: "pending" },
      status: "pending_payment",
    });

    return appointment;
  }

  async getAvailableSlots(doctorId, date) {
    const booked = await Appointment.find({ doctorId, appointmentDate: date });

    const allSlots = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "14:00",
      "14:30",
      "15:00",
    ];

    return allSlots.map((time) => ({
      time,
      available: !booked.some((a) => a.appointmentTime === time),
    }));
  }

  async updatePaymentStatus(appointmentId, status) {
    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        "payment.status": status,
        status: status === "completed" ? "scheduled" : "pending_payment",
      },
      { new: true }
    );
    if (!appointment) throw new Error("Appointment not found");
    return appointment;
  }
}

export default new AppointmentService();
