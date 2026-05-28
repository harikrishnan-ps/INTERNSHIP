# InternHub – Internship Management Portal (Frontend)

A professional Angular frontend for managing student internships, connecting colleges with companies.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Angular 19 (Standalone) | UI Framework |
| Angular Material v19 | Component Library |
| RxJS | Reactive programming |
| TypeScript | Type safety |
| SCSS | Styling |
| JWT | Authentication |

---

## Prerequisites

- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **npm** v9+
- **Angular CLI** (optional, npx also works)

---

## Installation

```bash
# Clone / navigate to project
cd Frontend

# Install dependencies
npm install

# Start the dev server
npm start
# or
npx ng serve
```

The app will be available at: **http://localhost:4200**

---

## Backend Connection

The frontend connects to the backend at:
```
http://localhost:5000/api
```

To change this, edit [`src/environments/environment.ts`](src/environments/environment.ts):

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',   // ← change this
  tokenKey: 'internship_token',
  userKey: 'internship_user',
};
```

---

## Project Structure

```
src/
├── app/
│   ├── auth/                  # Authentication pages
│   │   ├── login/             # Student login
│   │   ├── register/          # Student registration
│   │   ├── otp-verify/        # Email OTP verification
│   │   ├── forgot-password/   # Forgot password
│   │   ├── reset-password/    # Reset password
│   │   ├── admin-login/       # Admin login
│   │   └── auth.routes.ts
│   │
│   ├── student/               # Student features
│   │   ├── dashboard/         # Student home
│   │   ├── profile/           # View & edit profile
│   │   ├── internships/       # Browse & apply
│   │   ├── applications/      # Track applications
│   │   ├── materials/         # Study materials
│   │   ├── feedback/          # Submit feedback
│   │   └── student.routes.ts
│   │
│   ├── admin/                 # Admin features
│   │   ├── dashboard/         # Admin home
│   │   ├── internships/       # Create/edit/delete
│   │   ├── applications/      # Review & decide
│   │   ├── materials/         # Upload resources
│   │   ├── feedback/          # Manage form
│   │   ├── analytics/         # Statistics
│   │   └── admin.routes.ts
│   │
│   ├── shared/                # Reusable components
│   │   ├── shell/             # App layout (sidebar + toolbar)
│   │   ├── confirm-dialog/    # Confirmation modal
│   │   └── loading-spinner/   # Loading indicator
│   │
│   ├── services/              # API services
│   │   ├── api.service.ts         # HTTP wrapper
│   │   ├── auth.service.ts        # Auth + JWT
│   │   ├── internship.service.ts  # Internship CRUD
│   │   ├── application.service.ts # Applications
│   │   ├── profile.service.ts     # Student profile
│   │   ├── material-feedback.service.ts
│   │   ├── notification.service.ts # Toast messages
│   │   └── storage.service.ts     # localStorage
│   │
│   ├── guards/                # Route protection
│   │   └── auth.guard.ts      # authGuard, studentGuard, adminGuard, guestGuard
│   │
│   ├── interceptors/          # HTTP interceptors
│   │   ├── auth.interceptor.ts    # Auto-attach JWT
│   │   └── error.interceptor.ts   # Global error handling
│   │
│   ├── models/                # TypeScript interfaces
│   │   ├── auth.model.ts
│   │   ├── student.model.ts
│   │   ├── internship.model.ts
│   │   ├── application.model.ts
│   │   └── shared.model.ts
│   │
│   ├── app.component.ts       # Root component
│   ├── app.config.ts          # App providers
│   └── app.routes.ts          # Root routes
│
├── environments/
│   ├── environment.ts         # Development config
│   └── environment.prod.ts    # Production config
│
├── styles.scss                # Global styles
└── index.html                 # HTML entry point
```

---

## Available Pages

### Student
| Route | Page |
|---|---|
| `/auth/login` | Student Login |
| `/auth/register` | Student Registration |
| `/auth/verify-otp` | Email OTP Verification |
| `/auth/forgot-password` | Forgot Password |
| `/auth/reset-password` | Reset Password |
| `/student/dashboard` | Student Dashboard |
| `/student/profile` | My Profile (edit, upload resume) |
| `/student/internships` | Browse Eligible Internships |
| `/student/internships/:id` | Internship Details & Apply |
| `/student/applications` | My Applications (track status) |
| `/student/materials` | Study Materials |
| `/student/feedback` | Submit Feedback |

### Admin
| Route | Page |
|---|---|
| `/auth/admin-login` | Admin Login |
| `/admin/dashboard` | Admin Dashboard |
| `/admin/internships` | Manage Internships (CRUD) |
| `/admin/applications` | Review Applications (Accept/Reject) |
| `/admin/materials` | Upload Study Materials |
| `/admin/feedback` | Feedback Form Management |
| `/admin/analytics` | Statistics & Analytics |

---

## Key Features

- **JWT Authentication** – Token stored in localStorage, auto-attached to all requests
- **Route Guards** – `authGuard`, `studentGuard`, `adminGuard`, `guestGuard`
- **HTTP Interceptors** – Auto JWT header + global error handler (auto-logout on 401)
- **Eligibility Filtering** – Only shows internships matching student's CGPA/backlog profile
- **Status Tracking** – Pending / Accepted / Rejected application states
- **Toast Notifications** – Material snackbar for all feedback (success/error/info/warning)
- **Confirmation Dialogs** – For destructive actions (delete, withdraw, reject)
- **Responsive Design** – Mobile-first sidebar that collapses on small screens
- **Lazy Loading** – All modules loaded on demand for fast initial load
- **Angular Signals** – Reactive state management with `signal()` and `computed()`

---

## Build for Production

```bash
npm run build
# Output → dist/internship-portal/
```

---

## Development Commands

```bash
npm start            # Start dev server (http://localhost:4200)
npm run build        # Production build
npx ng generate component path/to/component --standalone  # Generate component
```

---

## Environment Variables

| Key | Default | Description |
|---|---|---|
| `apiUrl` | `http://localhost:5000/api` | Backend base URL |
| `tokenKey` | `internship_token` | localStorage key for JWT |
| `userKey` | `internship_user` | localStorage key for user data |
