# Bootcamp Student Activity – Backend

A backend system designed to manage bootcamp activities, student registrations, event tickets, and attendance tracking.

Built to simplify administrative operations and provide a structured workflow for managing paid members, enrollments, secure QR tickets, and student attendance.

## 🚀 Key Features

- **Authentication & Authorization:** Secure user authentication using JWT and role-based access control.
- **HR Paid Members Management:** Import and manage paid members through Excel and CSV sheets.
- **Automatic Student Provisioning:** Match registered users with HR records and automatically create or link student profiles.
- **Enrollment Management:** Manage student enrollments, tracks, and registration statuses.
- **Ticket Management:** Generate and manage event tickets with unique, secure QR tokens.
- **QR Code Scanning:** Validate tickets and support student check-in/check-out operations.
- **Attendance Management:** Record, update, filter, and export attendance records.
- **Statistics & Reporting:** Generate attendance statistics and export reports.
- **Audit Logging:** Track important administrative actions.

## 🛠️ Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- ExcelJS
- Multer

## 👥 User Roles

| Role | Description |
|---|---|
| User | Manages their profile and accesses their enrollment and ticket information. |
| Core | Scans tickets and manages student check-in/check-out. |
| Head | Has administrative access to manage users, students, enrollments, tickets, and attendance. |

## ⚙️ Installation & Setup

### Prerequisites
- Node.js
- MongoDB
- npm

### 1. Clone the repository

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure the required environment variables.

```env
PORT=
MONGO_URI=
JWT_SECRET=
```

Add any other variables required by your project configuration.

### 4. Run the application

Use the development or start script defined in `package.json`.

```bash
npm run dev
```

```
## Project Structure

Backend/
│
├── config/
│   └── dev.env
│
├── src/
│   │
│   ├── modules/
│   │   │
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.services.js
│   │   │   └── auth.validation.js
│   │   │
│   │   ├── users/
│   │   ├── hrMembers/
│   │   ├── students/
│   │   ├── tickets/
│   │   ├── attendance/
│   │   ├── events/
│   │   └── auditLogs/
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── rbac.middleware.js
│   │   ├── validate.middleware.js
│   │   ├── upload.middleware.js
│   │   └── error.middleware.js
│   │
│   ├── utils/
│   │   ├── Response
│   │   ├── Email
│   │   ├── Token
│   │   ├── Security
│   │   ├── enums
│   │   └── ...
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

## 📖 API Documentation

The API documentation covers endpoints, request/response structures, user roles, database relationships, and core business workflows.

See the project documentation for more details.

## 🔐 Security Notes

- Passwords should never be stored in plain text.
- Protected endpoints require authentication and appropriate permissions.
- QR tickets use secure tokens instead of exposing student emails.
- Environment secrets must never be committed to the repository.

## 👨‍💻 Contributors

Developed as part of the Bootcamp Student Activity project. 


-Eman Gamal
-Maram Ahmed
-Marwa Lotfy


mentored by:
Mostafa Akram

---

*Built with the goal of making bootcamp management simpler, more organized, and more reliable.*
