# Metro HealthCare Management System

A comprehensive healthcare management system with patient registration, appointment booking, medical records management, and analytics dashboard.

## 🏗️ System Architecture

### Frontend (React + Vite)

- **Patient Portal**: Registration, appointments, health cards, medical records
- **Staff Dashboard**: Patient management, appointment handling, QR scanning
- **Doctor Dashboard**: Appointments, medical records, patient history
- **Manager Dashboard**: Analytics, resource planning, reports

### Backend (Node.js + Express + MongoDB)

- RESTful API with JWT authentication
- Role-based access control (Patient, Staff, Doctor, Admin, Manager)
- Real-time data synchronization
- Comprehensive analytics and reporting

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd metro-healthcare
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database - Local MongoDB
MONGODB_URI=mongodb://localhost:27017/metro-healthcare

# OR use MongoDB Atlas (Cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/metro-healthcare?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
JWT_EXPIRE=30d

# Client URL (CORS)
CLIENT_URL=http://localhost:5173
```

### 4. Start MongoDB

**Local MongoDB:**

```bash
# On macOS/Linux
mongod --dbpath /path/to/data/directory

# On Windows
mongod.exe --dbpath C:\path\to\data\directory
```

**Or use MongoDB Atlas:**

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string and add to `.env`

### 5. Start Backend Server

```bash
cd backend
npm run dev
```

Server will run on `http://localhost:5000`

### 6. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file in frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start Frontend

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 👥 User Roles & Access

### 1. **Patient**

- Register and create profile
- Book appointments with doctors
- View/download health card
- Access medical records (read-only)
- Make payments

### 2. **Staff (Reception)**

- Scan patient QR codes
- Check-in patients
- Update patient information
- Create/modify appointments
- Add medical records
- Manage doctor schedules
- Regenerate health cards

### 3. **Doctor**

- View appointments
- Create medical records
- Add prescriptions
- View patient history
- Update availability

### 4. **Admin**

- Create doctor/staff accounts
- Manage users
- View all system data
- User activation/deactivation

### 5. **Manager**

- Analytics dashboard
- Patient flow analysis
- Service utilization reports
- Revenue analytics
- Staff performance metrics
- Export reports

## 🗄️ Database Schema

### Collections

1. **Users** - Authentication and role management
2. **Patients** - Patient profiles and demographics
3. **Doctors** - Doctor profiles and schedules
4. **Staff** - Staff member information
5. **Appointments** - Appointment scheduling and tracking
6. **MedicalRecords** - Patient medical history
7. **HealthCards** - Digital health cards with QR codes

## 🔐 API Authentication

All API requests (except login/register) require JWT token:

```javascript
headers: {
  'Authorization': 'Bearer <token>'
}
```

## 📊 Manager Analytics Features

### 1. Overview Dashboard

- Total patients, doctors, staff
- Today's appointments and revenue
- Key performance indicators

### 2. Patient Flow Analysis

- Daily visit patterns
- Hourly distribution (peak times)
- Weekly trends
- Average wait times

**Use Case**: Schedule staff during peak hours (9 AM - 12 PM)

### 3. Service Utilization

- Appointments by specialization
- Doctor performance metrics
- Consultation type distribution

**Use Case**: Identify popular specializations for resource allocation

### 4. Revenue Analytics

- Daily/monthly revenue trends
- Revenue by specialization
- Payment method distribution

**Use Case**: Financial planning and forecasting

### 5. Staff Performance

- Records created per staff member
- Doctor consultation counts
- Completion rates

**Use Case**: Performance reviews and training needs

## 🔌 API Endpoints

### Authentication

```
POST /api/auth/login
GET  /api/auth/me
```

### Patient

```
POST /api/patient/register
GET  /api/patient/profile
PUT  /api/patient/profile
GET  /api/patient/doctors
POST /api/patient/appointment
GET  /api/patient/appointments
GET  /api/patient/medical-records
```

### Staff/Doctor

```
GET  /api/staff-doctor/scan-qr/:cardNumber
GET  /api/staff-doctor/patients/search
GET  /api/staff-doctor/patient/:id
PUT  /api/staff-doctor/patient/:id
POST /api/staff-doctor/patient/:id/regenerate-card
POST /api/staff-doctor/medical-record
GET  /api/staff-doctor/appointments
PUT  /api/staff-doctor/appointment/:id/check-in
```

### Manager Analytics

```
GET /api/manager/analytics/overview
GET /api/manager/analytics/patient-flow
GET /api/manager/analytics/service-utilization
GET /api/manager/analytics/revenue
GET /api/manager/analytics/staff-performance
GET /api/manager/reports/export
```

## 🎯 Key Features

### For Patients

✅ Digital health card with QR code
✅ Online appointment booking
✅ Medical history access
✅ Payment integration
✅ Multi-language support (Sinhala, Tamil, English)

### For Staff

✅ QR code scanner for instant patient lookup
✅ Quick check-in process
✅ Patient information management
✅ Appointment scheduling
✅ Health card regeneration

### For Doctors

✅ Appointment management
✅ Digital medical record creation
✅ Prescription management
✅ Patient history view
✅ Schedule management

### For Managers

✅ Real-time analytics
✅ Resource planning insights
✅ Peak time identification
✅ Revenue tracking
✅ Performance metrics
✅ Exportable reports

## 🔄 Data Flow Example

### Patient Registration Flow

1. Patient fills registration form (6 steps)
2. System validates and creates user account
3. Generates unique health card with QR code
4. Stores patient data in MongoDB
5. Returns health card to patient

### Appointment Booking Flow

1. Patient selects doctor and specialization
2. System checks available time slots
3. Patient books appointment
4. Payment processing
5. Confirmation sent to patient and doctor
6. Appointment added to staff dashboard

### Check-in Flow

1. Staff scans patient health card QR code
2. System retrieves patient information
3. Staff confirms appointment
4. Updates appointment status to "checked-in"
5. Doctor receives notification

## 📈 Analytics Use Cases

### Resource Planning

- **Problem**: Long wait times during morning hours
- **Solution**: Analytics shows peak at 9-11 AM
- **Action**: Schedule additional staff during peak hours

### Service Optimization

- **Problem**: Underutilized specializations
- **Solution**: Service utilization report shows demand
- **Action**: Adjust doctor schedules and marketing

### Financial Management

- **Problem**: Revenue forecasting needed
- **Solution**: Historical revenue trends and patterns
- **Action**: Budget planning and investment decisions

## 🛠️ Development

### Backend Development

```bash
cd backend
npm run dev        # Start with nodemon
npm start         # Production mode
```

### Frontend Development

```bash
cd frontend
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview production build
```

## 📦 Project Structure

```
metro-healthcare/
├── backend/
│   ├── config/
│   │   └── db.js           # Database configuration
│   ├── models/
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Doctor.js
│   │   ├── Staff.js
│   │   ├── Appointment.js
│   │   ├── MedicalRecord.js
│   │   └── HealthCard.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── patient.js
│   │   ├── staffDoctor.js
│   │   ├── admin.js
│   │   └── manager.js
│   ├── middleware/
│   │   └── auth.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── PatientDashboard.jsx
    │   │   ├── StaffDashboard.jsx
    │   │   ├── DoctorDashboard.jsx
    │   │   └── ManagerDashboard.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env
    ├── vite.config.js
    └── package.json
```

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS configuration
- Rate limiting (production)

## 🚨 Troubleshooting

### Database Connection Issues

```bash
# Check if MongoDB is running
mongo --version
mongod --version

# Test connection
mongo mongodb://localhost:27017
```

### Port Already in Use

```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env
```

### CORS Errors

- Ensure CLIENT_URL in backend `.env` matches frontend URL
- Check VITE_API_URL in frontend `.env`

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Support

For issues and questions:

- Create an issue in the repository
- Contact: support@metrohealthcare.com

---

**Metro HealthCare Management System** - Empowering healthcare with technology 🏥
