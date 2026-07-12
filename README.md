# 🚛 TransitOps — Smart Transport Operations Platform

> **Odoo Hackathon Submission** | Team TransitOps

A full-stack fleet management platform designed to streamline transport operations — from vehicle dispatch and driver management to expense tracking and analytics — all in a sleek command-centre UI supporting both **Dark & Light Modes** system-wide.

---

## ✨ Features

### 🏠 Dashboard
- **7 Live KPI Cards** — Active Vehicles, Available Vehicles, Vehicles in Maintenance, Active Trips, Pending Trips, Drivers on Duty, Fleet Utilisation % (all dynamically calculated from active DB assets).
- **Recent Trips Table** with dynamic filtering by **Vehicle Type**, **Trip Status**, and **Depot Region**. Displays resolved driver/vehicle registration names directly from database joins.
- **Vehicle Status horizontal bars** — Available, On Trip, In Shop, Retired.

### 🔐 Authentication & Scope Matrix
- Desert highway live looping video background (`TransitOps.mp4` muted/autoplay) on **Login** and **Sign-Up** pages.
- Sidebar brand icon featuring the 4x4 grid matching the authentication brand identity.
- Strict **Role-Based Access Control (RBAC)** enforced dynamically across routes and action permissions:
  - 👤 **Fleet Manager**: Dashboard, Fleet (Vehicles), Analytics, Settings. *Write permissions strictly limited to Vehicles.*
  - 👤 **Driver (Dispatcher)**: Dashboard, Trips, Settings. *Write permissions strictly limited to Trips.*
  - 👤 **Safety Officer**: Dashboard, Drivers, Settings. *Write permissions strictly limited to Drivers & Expiry Email Reminders.*
  - 👤 **Financial Analyst**: Dashboard, Fuel & Expenses, Maintenance, Analytics, Settings. *Write permissions strictly limited to Fuel, general Expenses, and Workshop Maintenance logs.*

### 🚗 Fleet (Vehicles)
- Full vehicle CRUD — Register, Edit, Retire.
- **Document Vault**: Upload, catalog, and manage vehicle-specific compliance documents.
- Operational metrics per vehicle (total completed trips, total distance, revenue, operational cost, and ROI).

### 👤 Drivers & Compliance
- Driver compliance profiles with license details and license type filter.
- **Safety Score Indicator (0–100)** mapping driver safety rating.
- **License Renewal Alerts**: Safety Officers can trigger renewing email reminders to drivers with expiring licenses.
- **Email Notification Logs Panel**: Displays a historical log tracking sent emails, date delivered, and subject headers.

### 🗺️ Trips & Dispatch Lifecycle
- **Live Stepper**: Track trip lifecycle progress dynamically (**Draft ➔ Dispatched ➔ Completed or Cancelled**) from selected Live Board cards.
- **Business Rule Checks**:
  - Assigned vehicle must be `Available`.
  - Assigned driver must be `Available` (cannot be suspended or on-trip).
  - Cargo weight cannot exceed the vehicle's `max_load_capacity`.
  - Final odometer cannot be less than vehicle starting odometer.
- **Save as Draft** option: Allows dispatchers to save a draft shipment card and dispatch it later from the Live Board action triggers.

### 🔧 Maintenance & Workshop
- Log vehicles into the workshop (`In Shop` status auto-set).
- Confirm, close, and release logs with actual repair cost tracking mapped in **Indian Rupees (₹)**.

### 💰 Fuel & Expenses
- Track fuel purchases (liters filled, total cost) and general operating expenses (tolls, parts, repairs).
- Summary cards tracking Total Spend, Fuel Cost, and Other Costs.

### 📊 Analytics / Reports
- SVG dynamic monthly revenue charts and leaderboard tracking the costliest vehicles.
- **CSV Data Export** & **PDF Report Document Builder** with custom formatting supporting Indian Rupee currency indicators.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS, Lucide Icons, jsPDF, html2canvas |
| **Backend** | Node.js, Express.js, JWT (jsonwebtoken), bcryptjs |
| **Database** | MySQL 8 (mysql2 driver) |
| **Dev Tools** | Nodemon, Mocha, Supertest |

---

## 📁 Project Structure

```
Odoo Transport ERP/
├── Front End/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx        # Login page (Desert video bg, 4x4 brand logo)
│   │   │   ├── Register.jsx     # Sign-up page (aligned style with Login)
│   │   │   └── Sidebar.jsx      # Navigation sidebar (Light/Dark mode switcher)
│   │   ├── views/
│   │   │   ├── Dashboard.jsx    # Real-time metrics and filtered trips list
│   │   │   ├── Vehicles.jsx     # Fleet registry & Document Vault
│   │   │   ├── Drivers.jsx      # Driver compliance & Email Renewal Logs
│   │   │   ├── Trips.jsx        # Dispatch creation, save-drafts & lifecycle stepper
│   │   │   ├── Maintenance.jsx  # Workshop entries & vehicle releases
│   │   │   ├── Expenses.jsx     # Fuel fill-ups & general expense cards
│   │   │   └── Reports.jsx      # SVG visualizations, CSV & PDF exports
│   │   ├── services/
│   │   │   └── store.js         # API integration class mapping DB fields
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Token validation & session manager
│   │   ├── App.jsx              # Core theme wrapper & routing guards
│   │   └── index.css            # Stylesheet overrides for global Dark/Light states
│   ├── index.html
│   └── package.json
│
├── Backend/                     # Express.js REST API
│   ├── src/
│   │   ├── app.js               # Entry point (Port 3000)
│   │   ├── config/
│   │   │   └── database.js      # MySQL connection pool
│   │   ├── controllers/         # Handlers (RBAC constraints)
│   │   ├── models/              # Active record database queries
│   │   ├── routes/              # Express API endpoints
│   │   ├── middlewares/         # JWT verification & Error handlers
│   │   └── utils/
│   │       ├── db-init.js       # Auto-initialization script for DB schemas
│   │       └── seed.js          # Demo seed entries helper
│   ├── tests/
│   │   └── business-rules.test.js
│   └── package.json
```

---

## 🚀 How to Run the Application

### 1. Database Setup
Make sure you have a MySQL server running on **`localhost:3306`**.
Create a database named `transitops_db` (or let the auto-initializer handle it on start).

### 2. Configure Backend `.env`
Create a `.env` file inside the `Backend/` folder with the following parameters:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=transitops_db
DB_PORT=3306
JWT_SECRET=your_super_secret_jwt_key_here
```

### 3. Install & Start the Backend Server
Run these commands in your terminal to install dependencies, auto-create database tables, and start the development server:
```bash
# Navigate to Backend folder
cd Backend

# Install dependencies
npm install

# Seed demo data (creates initial vehicles, drivers, trips, and users)
npm run seed-db

# Run API server (served on port 3000 with nodemon)
npm run dev
```

### 4. Install & Start the Frontend Server
Open a **new terminal window** and run these commands to launch the Vite development server:
```bash
# Navigate to Front End folder
cd "Front End"

# Install dependencies
npm install

# Run Vite dev server (served on http://localhost:5173)
npm run dev
```

---

## 🔑 Demo Login Credentials

The `npm run seed-db` command populates the database with the following demo users (all share the password `password`):

| Role | Username | Email | Password |
|---|---|---|---|
| **Fleet Manager** | Fleet Manager Admin | `manager@transitops.com` | `password` |
| **Driver (Dispatcher)** | Akshay Kumar | `driver@transitops.com` | `password` |
| **Safety Officer** | Safety Lead | `safety@transitops.com` | `password` |
| **Financial Analyst** | Financial Analyst Admin | `finance@transitops.com` | `password` |

---

## 🎨 Global Design Tokens

| Property | Dark Mode Value | Light Mode Value |
|---|---|---|
| **Main Background** | `#0c0f17` (Deep Slate) | `#f8fafc` (Soft slate) |
| **Card / Panel** | `#141824` | `#ffffff` (White Card) |
| **Orange Accent** | `#92400e` / `#f59e0b` | `#92400e` / `#f59e0b` |
| **Border color** | `#1e293b` | `#e2e8f0` |
| **Currency Indicator** | `₹` (Indian Rupees) | `₹` (Indian Rupees) |
