# Vehicle Service Management System

A comprehensive full-stack application for managing vehicle service bookings with separate user and admin interfaces.

## Project Structure

```
fullstackproject/
├── backend/                    # Node.js/Express API server
│   ├── models/                # MongoDB models
│   ├── routes/                # API routes
│   ├── controllers/           # Route controllers
│   ├── middleware/            # Authentication & file upload middleware
│   ├── config/                # Database configuration
│   ├── uploads/               # File upload storage
│   └── server.js              # Main server file
├── user-frontend/             # AngularJS user interface
│   ├── js/                    # AngularJS app files
│   ├── views/                 # HTML templates
│   ├── css/                   # Custom styles
│   └── index.html             # Main HTML file
└── admin-frontend/            # AngularJS admin interface
    ├── js/                    # AngularJS app files
    ├── views/                 # HTML templates
    ├── css/                   # Custom styles
    └── index.html             # Main HTML file
```

## Features

### User Modules
- ✅ **User Registration & Login** - Account creation and authentication
- ✅ **Vehicle Management** - Add, edit, and manage vehicles
- ✅ **Service Booking** - Book appointments for vehicle services
- ✅ **Service Tracking** - Track booking status and service progress
- ✅ **Payment & Invoicing** - View invoices and make payments

### Admin Modules
- ✅ **Admin Authentication** - Secure admin login
- ✅ **Slot & Service Management** - Manage time slots and services
- ✅ **Booking Management** - View and update booking status
- ✅ **Service Progress Tracking** - Track individual service progress
- ✅ **Invoice & Payment Management** - Generate invoices and track payments

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** authentication
- **Bcrypt** for password hashing
- **Multer** for file uploads
- **CORS** for cross-origin requests

### Frontend
- **AngularJS** (v1.8.2) framework
- **Bootstrap 5** for responsive UI
- **Font Awesome** for icons
- **Custom CSS** for styling

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fullstackproject
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Update MongoDB connection in .env file
   # MONGODB_URI=mongodb://localhost:27017/vehicle_service_db
   
   npm run dev
   ```
   Backend runs on: http://localhost:5000

3. **User Frontend Setup**
   ```bash
   cd user-frontend
   npm install
   npm start
   ```
   User frontend runs on: http://localhost:3000

4. **Admin Frontend Setup**
   ```bash
   cd admin-frontend
   npm install
   npm start
   ```
   Admin frontend runs on: http://localhost:4000

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User/Admin login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Vehicle Management
- `GET /api/vehicles` - Get user vehicles
- `POST /api/vehicles` - Add new vehicle
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle

### Service Management
- `GET /api/services` - Get all services
- `POST /api/services` - Create service (Admin)
- `PUT /api/services/:id` - Update service (Admin)

### Booking Management
- `GET /api/bookings/slots/:date` - Get available slots
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
- `PUT /api/bookings/:id/status` - Update booking status (Admin)

### Payment & Invoicing
- `POST /api/payments/invoice/:bookingId` - Generate invoice (Admin)
- `GET /api/payments/invoices` - Get user invoices
- `POST /api/payments/pay/:invoiceId` - Process payment

### Admin Dashboard
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/slots` - Manage time slots
- `GET /api/users` - Manage users

## Default Admin Account

To create an admin account, use the registration endpoint with role modification or directly insert into MongoDB:

```javascript
// Example admin user
{
  firstName: "Admin",
  lastName: "User",
  email: "admin@example.com",
  password: "admin123",
  phone: "1234567890",
  role: "admin"
}
```

## Database Models

- **User** - User accounts (customers and admins)
- **Vehicle** - Vehicle information
- **Service** - Available services
- **TimeSlot** - Available appointment slots
- **Booking** - Service bookings
- **Invoice** - Generated invoices
- **Payment** - Payment transactions

## Features Overview

### User Features
1. **Dashboard** - Overview of vehicles, bookings, and invoices
2. **Vehicle Management** - Add/edit vehicle details with image upload
3. **Service Booking** - Select services, time slots, and book appointments
4. **Booking Tracking** - Real-time status updates of service progress
5. **Invoice Management** - View invoices and payment history
6. **Profile Management** - Update personal information

### Admin Features
1. **Dashboard** - Business analytics and recent activity
2. **User Management** - View and manage customer accounts
3. **Vehicle Oversight** - Monitor all registered vehicles
4. **Service Management** - Create and manage service offerings
5. **Time Slot Management** - Configure available appointment slots
6. **Booking Management** - Process bookings and update status
7. **Invoice Generation** - Create invoices for completed services
8. **Payment Tracking** - Monitor payment transactions

## Development Notes

- Backend uses JWT tokens for authentication
- File uploads stored in `backend/uploads/` directory
- Frontend uses AngularJS routing for SPA navigation
- Responsive design works on mobile and desktop
- Real-time status updates for booking progress
- Admin and user interfaces are completely separate

## Future Enhancements

- Email notifications for booking updates
- SMS alerts for appointment reminders
- Payment gateway integration (Stripe/Razorpay)
- Advanced reporting and analytics
- Mobile app development
- Real-time chat support

## Support

For any issues or questions, please refer to the API documentation or contact the development team.

---

**Note**: This is a complete full-stack application ready for development and testing. Make sure to configure your MongoDB connection and update any necessary environment variables before running the application.