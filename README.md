# Maradhi Tanzeem (مرضى تنظيم) - Patient Management Platform

A full-stack healthcare patient appointment and management platform built with Next.js 14 and Django 5.

## Tech Stack

**Frontend:** Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, Axios, Zustand, Recharts
**Backend:** Django 5, Django REST Framework, JWT Authentication, SQLite/PostgreSQL

## Quick Start

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Demo Credentials

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@medicare.com     | admin123    |
| Doctor  | dr.smith@medicare.com  | doctor123   |
| Patient | omar@email.com         | patient123  |

## Features

- Role-based authentication (Admin, Doctor, Patient)
- Appointment booking with conflict detection
- Doctor availability management
- Real-time notifications
- Reporting and analytics
- RTL Arabic language support
- Dark mode
- Responsive design

## API Endpoints

### Auth
- `POST /api/auth/register/` - Register
- `POST /api/auth/login/` - Login
- `POST /api/auth/token/refresh/` - Refresh token
- `POST /api/auth/logout/` - Logout
- `GET /api/auth/me/` - Current user

### Patients
- `GET/POST /api/patients/` - List/Create
- `GET/PUT/DELETE /api/patients/{id}/` - Detail

### Doctors
- `GET /api/doctors/` - List
- `GET /api/doctors/{id}/` - Detail
- `GET /api/doctors/{id}/availability/` - Availability

### Appointments
- `GET/POST /api/appointments/` - List/Create
- `GET/PUT/DELETE /api/appointments/{id}/` - Detail
- `PATCH /api/appointments/{id}/status/` - Update status

### Notifications
- `GET /api/notifications/` - List
- `PATCH /api/notifications/{id}/read/` - Mark read
- `PATCH /api/notifications/read-all/` - Mark all read
- `GET /api/notifications/unread-count/` - Unread count

### Reports
- `GET /api/reports/appointments/` - Appointments report
- `GET /api/reports/doctors/workload/` - Doctors workload
- `GET /api/reports/patients/demographics/` - Patient demographics
