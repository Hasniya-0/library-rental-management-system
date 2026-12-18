# BookNest – Library and Book Rental Management System

A full-stack MERN application developed for managing a library book catalog and book rental process.

## Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- Axios
- CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Multer
- MongoDB GridFS
- Nodemailer

## Features

### User Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.

### Book Catalog
- Browse books.
- View individual book details.
- Search by title, author, and description.
- Filter by category, format, and availability.
- Pagination.
- Upload and store book covers using MongoDB GridFS.

### Shopping Cart
- Guest cart using localStorage.
- User cart stored in MongoDB.
- Merge guest cart after login.
- Update quantities and remove books.

### Book Rental
- Checkout with stock validation.
- Automatic stock reduction.
- Configurable rental fee.
- Configurable rental period.
- Rental order creation.
- Rental confirmation email.
- Rental history.

## Project Structure

```text
library-rental-management-system/
├── client/
│   ├── src/
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── services/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Hasniya-0/library-rental-management-system.git
cd library-rental-management-system
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure MongoDB, JWT, rental, and SMTP settings.

### 4. Seed the database

```bash
npm run seed
```

### 5. Start the backend

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 6. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

Create a client `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the frontend

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Rental Configuration

The following backend environment variables configure the rental process:

- `RENTAL_FEE_PER_BOOK`: Rental fee per book.
- `RENTAL_DAYS`: Rental duration in days.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get logged-in user |
| GET | `/api/books` | Browse books |
| GET | `/api/books/:id` | Get book details |
| GET | `/api/books/:id/cover` | View book cover |
| POST | `/api/books/:id/cover` | Upload book cover |
| GET | `/api/cart` | Get user cart |
| POST | `/api/cart/items` | Add cart item |
| PUT | `/api/cart/items/:id` | Update cart item |
| DELETE | `/api/cart/items/:id` | Remove cart item |
| POST | `/api/rentals/checkout` | Create rental order |
| GET | `/api/rentals/history` | View rental history |

Protected endpoints require a JWT Bearer token.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private endpoints.
- Environment variables store sensitive configuration.
- `.env` files must not be committed to GitHub.

## Author

HASNIYA BANU

Developed as a MERN Stack Library and Book Rental Management System project.
