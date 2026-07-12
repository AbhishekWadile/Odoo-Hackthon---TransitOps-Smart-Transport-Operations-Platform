# 🚛 TransitOps — Smart Transport Operations Platform

> **Odoo Hackathon Submission** | Team TransitOps

A full-stack fleet management platform designed to streamline transport operations — from vehicle dispatch and driver management to expense tracking and analytics — all in a sleek black & orange command-centre UI.

---

## ✨ Features

### 🏠 Dashboard
- **7 live KPI cards** — Active Vehicles, Available, In Maintenance (orange alert), Active Trips, Pending Trips, Drivers on Duty, Fleet Utilisation %
- **Recent Trips table** with colour-coded status badges (On Trip / Completed / Draft / Dispatched)
- **Vehicle Status horizontal bars** — Available, On Trip, In Shop, Retired
- Filter panel — Vehicle Type, Status, Region

### 🚗 Fleet (Vehicles)
- Full vehicle CRUD — Register, Edit, Retire
- Filter by type (Truck / Van / Semi), status, and region
- Operational metrics per vehicle (total trips, revenue, cost)
- Role-based access: Only **Fleet Managers** can add/edit/delete

### 👤 Drivers
- Driver profile management with license tracking
- Safety score system (0–100)
- License expiry alerts with simulated email reminders
- Status tracking: Available / On Trip / Off Duty / Suspended

### 🗺️ Trips
- Full trip lifecycle: **Draft → Dispatched → Completed / Cancelled**
- Business rule validation:
  - Vehicle must be `Available` to dispatch
  - Driver must be `Available` to assign
  - Cargo weight cannot exceed vehicle `max_load_capacity`
  - Final odometer must exceed current vehicle odometer
- Fuel cost logging on trip completion

### 🔧 Maintenance
- Log vehicles into the workshop (`In Shop` status auto-set)
- Close maintenance logs with cost tracking

### 💰 Fuel & Expenses
- Fuel log (litres + cost per fill)
- General expense tracking (toll, permits, repairs, etc.)

### 📊 Analytics / Reports
- Fleet financial summary (revenue vs. cost per vehicle)
- Driver safety score leaderboard
- Fuel efficiency metrics
- PDF report export

### 🔐 Authentication
- JWT-based login with role-based access control
- 4 Roles: **Fleet Manager**, **Driver**, **Safety Officer**, **Financial Analyst**
- Desert highway live video background on login screen

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS, Chart.js, Lucide Icons, Font Awesome |
| **Backend** | Node.js, Express.js, JWT (jsonwebtoken), bcryptjs |
| **Database** | MySQL 8 (mysql2 driver) |
| **Dev Tools** | Nodemon, Mocha, Supertest |

---

## 📁 Project Structure

```
Projext X/
├── Front End/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx        # Login/logout page (desert video bg)
│   │   │   └── Sidebar.jsx      # Navigation sidebar (black/orange)
│   │   ├── views/
│   │   │   ├── Dashboard.jsx    # Main KPI dashboard
│   │   │   ├── Vehicles.jsx     # Fleet registry
│   │   │   ├── Drivers.jsx      # Driver profiles
│   │   │   ├── Trips.jsx        # Trip management
│   │   │   ├── Maintenance.jsx  # Workshop logs
│   │   │   ├── Expenses.jsx     # Fuel & expenses
│   │   │   └── Reports.jsx      # Analytics & PDF export
│   │   ├── services/
│   │   │   └── store.js         # API adapter (TransitOpsDB class)
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state & JWT management
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js           # Proxies /api → localhost:3000
│   └── package.json
│
├── Backend/                     # Express.js REST API
│   ├── src/
│   │   ├── app.js               # Server entry point (PORT 3000)
│   │   ├── config/
│   │   │   └── database.js      # MySQL connection pool
│   │   ├── controllers/         # Request handlers
│   │   ├── models/              # mysql2 query models
│   │   ├── routes/              # Express routers
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js   # JWT verification
│   │   │   └── error.middleware.js
│   │   └── utils/
│   │       ├── db-init.js       # Auto-creates all 7 DB tables
│   │       └── seed.js          # Seeds demo data
│   ├── tests/
│   │   └── business-rules.test.js
│   └── package.json
│
└── README.md
```

---

## 🗄️ Database Schema

**Database name:** `transitops_db`  
**Default credentials:** `root` / `root` on `localhost:3306`

| Table | Key Columns |
|---|---|
| `users` | id, name, email, password_hash, role |
| `vehicles` | id, registration_number, name, type, max_load_capacity, odometer, acquisition_cost, status, region |
| `drivers` | id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status |
| `trips` | id, source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status, final_odometer, fuel_consumed |
| `maintenance_logs` | id, vehicle_id, description, cost, start_date, end_date, status |
| `fuel_logs` | id, vehicle_id, liters, cost, date |
| `expenses` | id, vehicle_id, trip_id, type, amount, date, description |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://dev.mysql.com/downloads/mysql/) v8+ (or XAMPP / WAMP)
- npm v9+

---

### 1. Clone the Repository

```bash
git clone https://github.com/AbhishekWadile/Odoo-Hackthon---TransitOps-Smart-Transport-Operations-Platform.git
cd Odoo-Hackthon---TransitOps-Smart-Transport-Operations-Platform
```

---

### 2. Start MySQL

Make sure MySQL is running on `localhost:3306`.

> **Using XAMPP?** Open XAMPP Control Panel → Click **Start** next to MySQL.

---

### 3. Configure Backend Environment

Create a `.env` file inside the `Backend/` folder:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=transitops_db
DB_PORT=3306
JWT_SECRET=your_super_secret_jwt_key_here
```

---

### 4. Install & Run the Backend

```bash
cd Backend
npm install
npm run dev
```

On first run, the server **automatically creates all database tables** via `db-init.js`.

```
=================================================
TransitOps API Server running on port 3000
=================================================
```

> **Seed demo data** (optional but recommended):
> ```bash
> npm run seed-db
> ```

---

### 5. Install & Run the Frontend

Open a **new terminal**:

```bash
cd "Front End"
npm install
npm run dev
```

Open your browser at **[http://localhost:5173](http://localhost:5173)**

---

## 🔑 Demo Login Credentials

After running `npm run seed-db`:

| Role | Email | Password |
|---|---|---|
| **Fleet Manager** | manager@transitops.com | password |
| **Driver** | driver@transitops.com | password |
| **Safety Officer** | safety@transitops.com | password |
| **Financial Analyst** | finance@transitops.com | password |

---

## 🔌 API Reference

All endpoints are prefixed with `/api`. Protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login, returns JWT token |
| POST | `/api/auth/register` | Register new user |

### Vehicles
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/vehicles` | All roles |
| GET | `/api/vehicles/:id` | All roles |
| POST | `/api/vehicles` | Fleet Manager only |
| PUT | `/api/vehicles/:id` | Fleet Manager only |
| DELETE | `/api/vehicles/:id` | Fleet Manager only |

### Drivers
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/drivers` | All roles |
| POST | `/api/drivers` | Fleet Manager only |
| PUT | `/api/drivers/:id` | Fleet Manager only |

### Trips
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/trips` | All roles |
| POST | `/api/trips` | Fleet Manager, Driver |
| POST | `/api/trips/:id/dispatch` | Fleet Manager, Driver |
| POST | `/api/trips/:id/complete` | Fleet Manager, Driver |
| POST | `/api/trips/:id/cancel` | Fleet Manager, Driver |

### Maintenance
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/maintenance` | All roles |
| POST | `/api/maintenance` | Fleet Manager only |
| POST | `/api/maintenance/:id/close` | Fleet Manager only |

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses/fuel` | Get fuel logs |
| POST | `/api/expenses/fuel` | Log fuel fill-up |
| GET | `/api/expenses/other` | Get general expenses |
| POST | `/api/expenses/other` | Log an expense |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/dashboard` | KPI summary |
| GET | `/api/reports/analytics` | Charts data |

---

## 🧪 Running Tests

```bash
cd Backend
npm test
```

Tests cover business rule validations:
- Cargo weight vs vehicle load capacity
- Odometer increment validation on trip completion
- Duplicate registration number prevention
- Status transition rules

---

## 🎨 Design System

| Token | Value | Usage |
|---|---|---|
| Background | `#111111` | Page & sidebar |
| Card | `#1a1a1a` | Cards & panels |
| Border | `#2a2a2a` | Card borders |
| **Orange** | `#f97316` | Active nav, highlights, CTAs |
| White | `#ffffff` | Primary text |
| Grey | `#888888` | Secondary text, labels |
| Green | `#22c55e` | Available / Completed |
| Blue | `#3b82f6` | On Trip / Dispatched |
| Amber | `#f59e0b` | In Shop / Warning |
| Red | `#ef4444` | Retired / Error |

---

## 👥 Team

| Name | Role |
|---|---|
| Abhishek Wadile | Backend & Database Architecture |
| Vinit Babar | Frontend & UI/UX Development |

---

## 📄 License

Built for the **Odoo Hackathon**. Open-source for educational purposes.

---

<div align="center">
  <strong>Built with ❤️ for the Odoo Hackathon</strong><br/>
  <em>TransitOps — Making Fleet Management Smarter</em>
</div>
