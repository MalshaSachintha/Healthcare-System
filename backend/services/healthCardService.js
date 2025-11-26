// services/healthCardService.js
import QRCode from "qrcode";
import HealthCard from "../models/HealthCard.js";

/**
 * Service responsible for health card operations
 * Following Single Responsibility Principle
 */

class HealthCardService {
  /**
   * Generate a unique card number
   */
  generateCardNumber() {
    return "MHC-" + Date.now().toString().slice(-8);
  }

  /**
   * Generate QR code for health card
   */
  async generateQRCode(cardNumber, patientName) {
    try {
      const qrData = `${cardNumber}-${patientName.replace(/\s+/g, "-")}`;
      const qrCodeUrl = await QRCode.toDataURL(qrData);
      return qrCodeUrl;
    } catch (error) {
      throw new Error("Failed to generate QR code: " + error.message);
    }
  }

  /**
   * Create and store a new health card
   */
  async createHealthCard(patientId, userId, patientData) {
    try {
      const cardNumber = this.generateCardNumber();
      const qrCodeUrl = await this.generateQRCode(
        cardNumber,
        patientData.fullName
      );

      const healthCard = await HealthCard.create({
        patientId,
        userId,
        cardNumber,
        qrCodeUrl,
        patientName: patientData.fullName,
        dateOfBirth: patientData.dateOfBirth,
        bloodType: patientData.bloodType || "O+",
      });

      return healthCard;
    } catch (error) {
      throw new Error("Failed to create health card: " + error.message);
    }
  }

  /**
   * Get health card by patient ID
   */
  async getHealthCardByPatientId(patientId) {
    try {
      const healthCard = await HealthCard.findOne({
        patientId,
        isActive: true,
      });
      if (!healthCard) {
        throw new Error("Health card not found");
      }
      return healthCard;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get health card by card number
   */
  async getHealthCardByCardNumber(cardNumber) {
    try {
      const healthCard = await HealthCard.findOne({
        cardNumber,
        isActive: true,
      });
      if (!healthCard) {
        throw new Error("Health card not found");
      }
      return healthCard;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Deactivate health card
   */
  async deactivateHealthCard(patientId) {
    try {
      const healthCard = await HealthCard.findOneAndUpdate(
        { patientId },
        { isActive: false },
        { new: true }
      );
      return healthCard;
    } catch (error) {
      throw new Error("Failed to deactivate health card: " + error.message);
    }
  }

  /**
   * Generate health card download data (HTML)
   */
  generateHealthCardHTML(healthCard) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Health Card - ${healthCard.cardNumber}</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .card-container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
            width: 600px;
            border: 4px solid #14b8a6;
          }
          .card-header {
            background: linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%);
            color: white;
            padding: 30px;
            text-align: center;
          }
          .card-header h1 {
            margin: 0;
            font-size: 32px;
            font-weight: bold;
          }
          .card-header p {
            margin: 5px 0 0 0;
            font-size: 14px;
            opacity: 0.9;
          }
          .card-body {
            padding: 40px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
          }
          .info-section {
            grid-column: 1;
          }
          .qr-section {
            grid-column: 2;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #f3f4f6;
            border-radius: 15px;
            padding: 20px;
          }
          .info-item {
            margin-bottom: 20px;
          }
          .info-label {
            font-size: 12px;
            color: #6b7280;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
          }
          .info-value {
            font-size: 18px;
            color: #1f2937;
            font-weight: bold;
          }
          .card-number {
            color: #14b8a6;
            font-size: 24px;
          }
          .qr-code {
            width: 200px;
            height: 200px;
            margin-bottom: 10px;
          }
          .qr-label {
            font-size: 11px;
            color: #6b7280;
            text-align: center;
          }
          .footer {
            background: #f9fafb;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
            border-top: 2px solid #e5e7eb;
          }
          @media print {
            body {
              background: white;
            }
            .card-container {
              box-shadow: none;
              border: 2px solid #14b8a6;
            }
          }
        </style>
      </head>
      <body>
        <div class="card-container">
          <div class="card-header">
            <h1>Metro HealthCare</h1>
            <p>Digital Health Card</p>
          </div>
          <div class="card-body">
            <div class="info-section">
              <div class="info-item">
                <div class="info-label">Card Number</div>
                <div class="info-value card-number">${
                  healthCard.cardNumber
                }</div>
              </div>
              <div class="info-item">
                <div class="info-label">Patient Name</div>
                <div class="info-value">${healthCard.patientName}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Date of Birth</div>
                <div class="info-value">${new Date(
                  healthCard.dateOfBirth
                ).toLocaleDateString()}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Blood Type</div>
                <div class="info-value" style="color: #dc2626;">${
                  healthCard.bloodType
                }</div>
              </div>
              <div class="info-item">
                <div class="info-label">Issue Date</div>
                <div class="info-value">${new Date(
                  healthCard.issueDate
                ).toLocaleDateString()}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Valid Until</div>
                <div class="info-value">${new Date(
                  healthCard.expiryDate
                ).toLocaleDateString()}</div>
              </div>
            </div>
            <div class="qr-section">
              <img src="${
                healthCard.qrCodeUrl
              }" alt="QR Code" class="qr-code" />
              <p class="qr-label">Scan at any Metro HealthCare facility</p>
            </div>
          </div>
          <div class="footer">
            <p>This is an official health card issued by Metro HealthCare</p>
            <p>For assistance, call: +94 11 234 5678 | Email: support@metrohc.com</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export default new HealthCardService();
