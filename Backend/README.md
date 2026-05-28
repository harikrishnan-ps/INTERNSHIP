# 🎓 Internship Management Portal — Backend API

A production-grade REST API built with **C# .NET 8.0.8**, **Entity Framework Core**, **MySQL**, **JWT Authentication**, **MailKit email**, and local file storage.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Framework | C# .NET 8.0.8 (ASP.NET Core Web API) |
| ORM | Entity Framework Core 8.0.8 + Pomelo MySQL |
| Database | MySQL 8.x |
| Authentication | JWT Bearer Tokens |
| Password Hashing | BCrypt.Net-Next |
| Email | MailKit + MimeKit |
| File Uploads | ASP.NET Core IFormFile |
| API Docs | Swagger / OpenAPI |
| Background Tasks | .NET BackgroundService (PeriodicTimer) |

---

## 📋 Prerequisites

- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [MySQL 8.x](https://dev.mysql.com/downloads/mysql/)
- Gmail account with [App Password](https://myaccount.google.com/apppasswords) enabled (for emails)

---

## ⚙️ Setup Instructions

### 1. Clone / Open the Project

```bash
cd d:\PROJECTS\INTERNSHIP\Backend
```

### 2. Install .NET 8 SDK

Download and install from: https://dotnet.microsoft.com/download/dotnet/8.0

Verify installation:
```bash
dotnet --version
# Expected: 8.0.x
```

### 3. Configure `appsettings.json`

Edit `appsettings.json` and update these sections:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=internship_portal;User Id=root;Password=YOUR_MYSQL_PASSWORD;CharSet=utf8mb4;"
  },
  "Jwt": {
    "Key": "YourSuperSecretJwtKeyAtLeast32CharactersLong!"
  },
  "Email": {
    "SmtpHost": "smtp.gmail.com",
    "SmtpPort": 587,
    "Username": "your-gmail@gmail.com",
    "Password": "your-app-password",
    "FromAddress": "your-gmail@gmail.com"
  }
}
```

> **Gmail Setup**: Enable 2FA and generate an [App Password](https://myaccount.google.com/apppasswords). Use the App Password in the `Email:Password` field — **not** your regular Gmail password.

### 4. Create MySQL Database

```sql
CREATE DATABASE internship_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Install NuGet Packages & Run Migrations

```bash
# Restore packages
dotnet restore

# Install EF Core CLI tools (if not already installed)
dotnet tool install --global dotnet-ef

# Create the initial migration
dotnet ef migrations add InitialCreate --output-dir Data/Migrations

# Apply migrations to the database
dotnet ef database update
```

### 6. Run the Server

```bash
dotnet run
```

The server will start and automatically:
- Apply any pending migrations
- Seed the default admin account
- Create upload directories

**Default Admin Credentials:**
- Email: `admin@internshipportal.com`
- Password: `Admin@123`

> ⚠️ Change these immediately in `appsettings.json` under `DefaultAdmin` section.

---

## 🌐 API Endpoints

Swagger UI is available at: **http://localhost:5000/swagger**

### Authentication — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Student registration |
| POST | `/api/auth/verify-otp` | None | Verify email OTP |
| POST | `/api/auth/login` | None | Login (student/admin) |
| POST | `/api/auth/forgot-password` | None | Request password reset OTP |
| POST | `/api/auth/reset-password` | None | Reset password with OTP |
| POST | `/api/auth/resend-otp` | None | Resend verification OTP |

### Student — `/api/students`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/students/profile` | Student | Get own profile |
| PUT | `/api/students/profile` | Student | Update profile |
| POST | `/api/students/upload/resume` | Student | Upload resume (PDF/DOC) |
| POST | `/api/students/upload/document` | Student | Upload academic document |
| GET | `/api/students/internships` | Student | Get eligible internships |
| POST | `/api/students/apply/{id}` | Student | Apply for internship |
| GET | `/api/students/applications` | Student | View own applications |
| GET | `/api/students/materials` | Student | View study materials |
| POST | `/api/students/feedback` | Student | Submit feedback |
| GET | `/api/students/feedback/status` | Student | Check if form is open |

### Internships — `/api/internships`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/internships` | Admin | List all internships |
| GET | `/api/internships/{id}` | Admin | Get internship by ID |
| POST | `/api/internships` | Admin | Create internship |
| PUT | `/api/internships/{id}` | Admin | Update internship |
| DELETE | `/api/internships/{id}` | Admin | Delete internship |

### Applications — `/api/applications`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/applications` | Admin | Get all applications |
| GET | `/api/applications/{id}` | Admin | Get application by ID |
| PUT | `/api/applications/{id}/status` | Admin | Update status + send email |

### Study Materials — `/api/materials`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/materials` | Any | List all materials |
| GET | `/api/materials/{id}` | Any | Get material by ID |
| POST | `/api/materials` | Admin | Upload material file |
| POST | `/api/materials/link` | Admin | Add external link |
| DELETE | `/api/materials/{id}` | Admin | Delete material |
| GET | `/api/materials/{id}/download` | Any | Download file |

### Feedback — `/api/feedback`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/feedback` | Admin | View all feedback |
| GET | `/api/feedback/settings` | Any | Get form status |
| PUT | `/api/feedback/settings` | Admin | Open/close form |

### Dashboard — `/api/dashboard`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/stats` | Admin | Portal statistics |
| GET | `/api/dashboard/analytics` | Admin | Per-internship analytics |

---

## 🔐 Authentication

All protected endpoints require a JWT Bearer token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### Login Request Example

```json
POST /api/auth/login
{
  "email": "student@example.com",
  "password": "Password@123",
  "role": "student"
}
```

### Login Response

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "role": "student",
    "userId": 1,
    "name": "John Doe",
    "email": "student@example.com"
  }
}
```

---

## 📂 Folder Structure

```
Backend/
├── controllers/            # HTTP request handlers
│   ├── AuthController.cs
│   ├── StudentController.cs
│   ├── InternshipController.cs
│   ├── ApplicationController.cs
│   ├── MaterialController.cs
│   ├── FeedbackController.cs
│   └── DashboardController.cs
│
├── services/               # Business logic layer
│   ├── AuthService.cs
│   ├── StudentService.cs
│   ├── InternshipService.cs
│   ├── ApplicationService.cs
│   ├── MaterialService.cs
│   ├── FeedbackService.cs
│   ├── DashboardService.cs
│   ├── EmailService.cs         # MailKit email templates
│   ├── FileUploadService.cs    # File validation & storage
│   └── InternshipExpiryService.cs  # Background auto-expiry
│
├── models/                 # EF Core entity models
│   ├── Student.cs
│   ├── Admin.cs
│   ├── Internship.cs
│   ├── Application.cs
│   ├── StudyMaterial.cs
│   ├── Feedback.cs
│   ├── OtpVerification.cs
│   └── FeedbackSetting.cs
│
├── DTOs/                   # Data Transfer Objects
│   ├── Auth/AuthDtos.cs
│   ├── Student/StudentDtos.cs
│   ├── Internship/InternshipDtos.cs
│   ├── Application/ApplicationDtos.cs
│   ├── Material/MaterialDtos.cs
│   ├── Feedback/FeedbackDtos.cs
│   └── Dashboard/DashboardDtos.cs
│
├── Data/                   # Database layer
│   ├── AppDbContext.cs     # EF Core DbContext
│   ├── Seeders/
│   │   └── AdminSeeder.cs  # Seeds default admin
│   └── Migrations/         # Auto-generated EF migrations
│
├── middleware/             # ASP.NET Core middleware
│   └── ExceptionHandlingMiddleware.cs
│
├── utils/                  # Shared utilities
│   ├── JwtHelper.cs
│   ├── OtpHelper.cs
│   ├── FileHelper.cs
│   └── ResponseHelper.cs
│
├── uploads/                # Runtime file storage (git-ignored)
│   ├── resumes/
│   ├── documents/
│   └── materials/
│
├── Program.cs              # App entry point + DI wiring
├── appsettings.json        # Configuration
├── appsettings.Development.json
├── InternshipPortal.csproj
├── .env.example
└── .gitignore
```

---

## 🗃️ Database Schema

```sql
students           → id, name, email, password_hash, college, cgpa, backlog_count,
                     skills (JSON), resume_path, academic_document_path,
                     is_verified, created_at

admins             → id, name, email, password_hash, created_at

internships        → id, title, description, required_skills (JSON),
                     minimum_cgpa, maximum_backlogs, deadline, openings,
                     status (Active/Expired), created_at

applications       → id, student_id (FK), internship_id (FK),
                     status (Pending/Accepted/Rejected), applied_at
                     UNIQUE(student_id, internship_id)

study_materials    → id, title, description, file_path, link_url,
                     uploaded_by (FK→admins), uploaded_at

feedbacks          → id, student_id (FK), feedback_message, submitted_at

otp_verifications  → id, email, otp_code, expires_at, is_used, created_at

feedback_settings  → id, is_open, updated_at
```

---

## 📧 Email Templates

The following HTML email templates are included:

| Template | Trigger |
|---|---|
| OTP Verification | Student registration |
| OTP Reset | Forgot password flow |
| Application Accepted | Admin sets status to Accepted |
| Application Rejected | Admin sets status to Rejected |

---

## 🔄 Eligibility Logic

When `GET /api/students/internships` is called, the API automatically filters:

1. ✅ Internship must be `Active`
2. ✅ `internship.deadline > now`
3. ✅ `student.cgpa >= internship.minimum_cgpa`
4. ✅ `student.backlog_count <= internship.maximum_backlogs`
5. ✅ Student has not already applied to this internship

---

## ⏰ Auto-Expiry

A background service (`InternshipExpiryService`) runs every **1 hour** and marks all internships whose `deadline < now` as `Expired`. It also runs once at startup.

---

## 🏥 Health Check

```
GET http://localhost:5000/health
```

Returns `Healthy` when the application is running.

---

## 🔒 Security Features

- Passwords hashed with **BCrypt** (cost factor 11)
- JWT tokens with configurable expiry
- Role-based authorization (`student` / `admin`)
- Email enumeration protection on forgot-password
- File type and size validation
- Global exception handler (no stack traces leaked to client)
- CORS restricted to Angular frontend origin

---

## 🛠️ Development Commands

```bash
# Run the API
dotnet run

# Run with hot reload
dotnet watch run

# Build (check for compile errors)
dotnet build

# Add a new migration
dotnet ef migrations add <MigrationName> --output-dir Data/Migrations

# Apply migrations
dotnet ef database update

# Rollback last migration
dotnet ef migrations remove
```

---

## 🌍 CORS

The API is configured to accept requests from:
- `http://localhost:4200` (Angular dev server)
- `https://localhost:4200`

To add more origins, update `Cors:AllowedOrigins` in `appsettings.json`.

---

## 📊 API Response Format

All endpoints return a consistent JSON structure:

```json
{
  "success": true,
  "message": "Operation description",
  "data": { ... }
}
```

On error:
```json
{
  "success": false,
  "message": "Error description",
  "errors": { ... }
}
```
