# Food Donation & Waste Management System

A complete full-stack capstone application for connecting food donors, NGOs, volunteers, and administrators so surplus food can be listed, requested, collected, delivered, and tracked.

## A. Problem Statement

Food wastage is a major issue in restaurants, hotels, canteens, events, and households where surplus food may be discarded even when it is still suitable for consumption. At the same time, NGOs and community organizations work with people who need food but may not have an efficient way to discover and collect available surplus food.

The proposed **Food Donation & Waste Management System** provides a centralized digital platform where donors can register surplus food, NGOs can discover and request suitable donations, volunteers can manage pickup and delivery tasks, and administrators can monitor the complete workflow. The system improves coordination, transparency, and utilization of surplus food while reducing avoidable food waste.

## B. Solution & Technology Stack

### Main solution
- Role-based registration and login
- JWT authentication
- Password hashing with bcrypt
- Donor food donation management
- NGO donation browsing and request management
- Volunteer pickup/delivery task management
- Admin user, donation, request, and task monitoring
- Dashboard statistics
- Donation status tracking
- Feedback after completed donation
- REST APIs documented in this README
- Responsive React UI

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT |
| Password Security | bcryptjs |
| API Format | REST / JSON |
| Development | Git, GitHub, Postman |

## C. How to Run Application

### Prerequisites
- Node.js 18+ (Node 24 is supported)
- npm
- MongoDB local installation OR MongoDB Atlas account
- Git

### 1. Clone repository
```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Food_Donation_Waste_Management_Capstone
```

### 2. Backend setup
```bash
cd backend
npm install
copy .env.example .env
```

Open `.env` and set:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/food_donation
JWT_SECRET=your_strong_secret_key
```

Start backend:
```bash
npm run dev
```

Backend URL:
`http://localhost:5000`

Health check:
`http://localhost:5000/api/health`

### 3. Frontend setup

Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Frontend URL:
`http://localhost:5173`

### 4. Create an admin account

After registering a normal account, the easiest development method is to create an admin through MongoDB by changing the user's `role` field to:

```text
admin
```

For demonstration, use the included demo accounts after running the optional seed script:

```bash
cd backend
npm run seed
```

Demo accounts:
- Admin: `admin@foodshare.com` / `Admin@123`
- Donor: `donor@foodshare.com` / `Donor@123`
- NGO: `ngo@foodshare.com` / `Ngo@123`
- Volunteer: `volunteer@foodshare.com` / `Volunteer@123`

## D. Actors / User Roles

### 1. Food Donor
- Register and login
- Add surplus food
- Edit/delete own available donations
- View donation history
- Track donation status
- View feedback

### 2. NGO
- Register and login
- Browse available food donations
- Send requests for donations
- View request history
- Track request status
- Confirm receipt
- Submit feedback

### 3. Volunteer
- Register and login
- View assigned pickup/delivery tasks
- Accept tasks
- Mark food as picked up
- Mark delivery as completed
- View task history

### 4. Admin
- View platform dashboard
- View users
- View all donations
- View all requests
- View all delivery tasks
- Assign volunteers to approved requests
- Update request status
- Monitor overall activity

## E. Actor-wise API Documentation

Base URL:
`http://localhost:5000/api`

### Authentication APIs

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/auth/register` | POST | No | Create user |
| `/auth/login` | POST | No | Login and receive JWT |
| `/auth/me` | GET | Yes | Get current user |

Register request:
```json
{
  "name": "Ridhi",
  "email": "ridhi@example.com",
  "password": "Password@123",
  "phone": "9876543210",
  "role": "donor"
}
```

Login request:
```json
{
  "email": "ridhi@example.com",
  "password": "Password@123"
}
```

Expected login response:
```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": {
    "id": "...",
    "name": "Ridhi",
    "email": "ridhi@example.com",
    "role": "donor"
  }
}
```

### Donor APIs

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/donations` | POST | Donor | Create donation |
| `/donations/my` | GET | Donor | View own donations |
| `/donations/:id` | PUT | Donor | Update donation |
| `/donations/:id` | DELETE | Donor | Delete donation |
| `/donations` | GET | Any logged-in user | Browse available donations |
| `/donations/:id` | GET | Any logged-in user | View donation |

Create donation:
```json
{
  "foodName": "Veg Biryani",
  "category": "Cooked Meal",
  "quantity": 40,
  "unit": "plates",
  "location": "Sector 14, Gurugram",
  "pickupTime": "2026-11-29T14:00:00",
  "expiryTime": "2026-11-29T20:00:00",
  "description": "Fresh surplus food from an event"
}
```

### NGO APIs

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/requests` | POST | NGO | Request a donation |
| `/requests/my` | GET | NGO | View own requests |
| `/requests/:id/receipt` | PATCH | NGO | Confirm receipt |

Request:
```json
{
  "donationId": "DONATION_ID",
  "quantityRequested": 20,
  "message": "Required for community meal service."
}
```

### Volunteer APIs

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/tasks/my` | GET | Volunteer | View assigned tasks |
| `/tasks/:id/accept` | PATCH | Volunteer | Accept task |
| `/tasks/:id/pickup` | PATCH | Volunteer | Mark pickup complete |
| `/tasks/:id/deliver` | PATCH | Volunteer | Mark delivery complete |

### Admin APIs

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/admin/stats` | GET | Admin | Dashboard statistics |
| `/admin/users` | GET | Admin | List users |
| `/admin/requests` | GET | Admin | List requests |
| `/admin/tasks` | GET | Admin | List tasks |
| `/admin/requests/:id/approve` | PATCH | Admin | Approve NGO request |
| `/admin/requests/:id/reject` | PATCH | Admin | Reject request |
| `/admin/requests/:id/assign` | PATCH | Admin | Assign volunteer |

Assign volunteer:
```json
{
  "volunteerId": "VOLUNTEER_ID"
}
```

### Feedback API

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/feedback` | POST | NGO | Submit donation feedback |
| `/feedback/donation/:id` | GET | Logged in | View donation feedback |

Feedback request:
```json
{
  "donationId": "DONATION_ID",
  "rating": 5,
  "comment": "Food was fresh and delivery was smooth."
}
```

## Project Structure

```text
Food_Donation_Waste_Management_Capstone/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── src/
│       ├── server.js
│       ├── config/db.js
│       ├── middleware/auth.js
│       ├── middleware/error.js
│       ├── models/
│       ├── routes/
│       └── utils/
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api.js
        ├── styles.css
        └── components/
```

## Complete Workflow

1. Donor registers/logs in.
2. Donor adds surplus food.
3. Donation becomes available.
4. NGO browses available donations.
5. NGO submits request.
6. Admin reviews and approves/rejects request.
7. Admin assigns a volunteer.
8. Volunteer accepts the task.
9. Volunteer picks up food.
10. Volunteer delivers food.
11. NGO confirms receipt.
12. NGO submits feedback.
13. Admin dashboard reflects the completed workflow.

## Security Features

- JWT-based authentication
- Password hashing using bcrypt
- Role-based route protection
- Protected admin routes
- Input validation
- Centralized error handling
- Environment variables for secrets

## GitHub Submission Checklist

- [ ] Push complete source code to GitHub
- [ ] Keep README.md in repository root
- [ ] Add `.env` to `.gitignore`
- [ ] Add screenshots of UI
- [ ] Test APIs in Postman
- [ ] Verify donor/NGO/volunteer/admin workflows
- [ ] Demonstrate database records
- [ ] Demonstrate frontend + backend running together
#   f o o d - d o n a t i o n -  
 