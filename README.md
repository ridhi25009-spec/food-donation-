# FoodShare – Food Donation & Waste Management System

A full-stack capstone project connecting food donors, NGOs and volunteers to reduce food waste and coordinate safe food collection and delivery.

## Technology
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt

## Prerequisites
- Node.js 18+
- MongoDB Community Server running locally, OR a MongoDB Atlas connection string
- npm

## Setup

### 1. Backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and set values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/food_donation
JWT_SECRET=replace_this_with_a_long_random_secret
```

Then run:

```bash
npm run seed
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal in `frontend`:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). If Vite selects another port, the backend CORS allows localhost ports 5173–5180.

## Demo accounts
Run `npm run seed` in backend after MongoDB is connected.

| Role | Email | Password |
|---|---|---|
| Admin | admin@foodshare.com | Admin@123 |
| Donor | donor@foodshare.com | Donor@123 |
| NGO | ngo@foodshare.com | Ngo@123 |
| Volunteer | volunteer@foodshare.com | Volunteer@123 |

Seed data includes sample donations and task records in **Pending, Assigned, In Progress and Completed** states. The seed script clears and recreates only the demo dataset; do not run it against a database containing real user data.

## Main features
- Role-based registration and login
- Donor can create and view donations
- NGO can browse available donations and request food
- Admin can review requests and assign volunteers
- Volunteer can view assigned tasks and update task progress
- Task dashboard displays status counts and sample task cards
- Feedback endpoint and API collection

## API overview
All endpoints are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register user |
| POST | `/auth/login` | Public | Login |
| GET | `/auth/me` | Authenticated | Current user |
| GET/POST | `/donations` | Authenticated | List/create donations |
| GET/PUT/DELETE | `/donations/:id` | Owner/Admin | Read/update/delete donation |
| GET/POST | `/requests` | Authenticated | List/create NGO requests |
| PATCH | `/requests/:id/status` | Admin | Approve/reject request |
| GET | `/tasks` | Volunteer/Admin | List tasks |
| PATCH | `/tasks/:id/status` | Assigned volunteer/Admin | Update task status |
| POST | `/tasks/assign` | Admin | Assign volunteer to request |
| GET | `/admin/stats` | Admin | Dashboard counts |
| GET | `/admin/users` | Admin | List users |

## GitHub
Do not commit `.env`, `node_modules`, or build output. `.gitignore` is included.
