# Inventory Management System

A full-stack inventory management application built with React, Node.js, Express, and MySQL.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router, Axios
- **Backend:** Node.js, Express 5
- **Database:** MySQL with `mysql2`
- **Authentication:** JWT access and refresh tokens
- **API base URL:** `http://localhost:5000/api`

## Features

- Admin and Staff authentication with role-based access
- Dashboard with inventory summaries
- Product, category, and supplier management
- Stock In, Stock Out, and Stock Adjustment
- Stock transaction history
- Low-stock alerts
- Current stock and stock movement reports
- Product report export in CSV format

## Prerequisites

Install the following before setting up the project:

- Node.js (LTS recommended)
- npm (included with Node.js)
- MySQL Server
- Git

Make sure the MySQL server is running before starting the backend.

## Project Structure

```text
Inventory-management/
├── client/                 # React + Vite frontend
│   ├── src/
│   ├── .env.example
│   └── package.json
├── server/                 # Express backend
│   ├── database/
│   │   ├── schema.sql
│   │   ├── seed.sql
│   │   └── migrations/
│   ├── src/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/HERMON19DP/Inventory-management.git
cd Inventory-management
```

### 2. Set up the MySQL database

Start MySQL and create the database tables by importing the schema.

From the project root, run:

```bash
mysql -u root -p < server/database/schema.sql
```

Enter your MySQL password when prompted.

Load the sample categories, suppliers, and products:

```bash
mysql -u root -p < server/database/seed.sql
```

The schema creates the `inventory_management` database. The seed file inserts sample inventory data.

> **Note:** If Git Bash reports `mysql: command not found`, add your MySQL Server `bin` directory to the Windows PATH, restart Git Bash, and verify with `mysql --version`. You can also run the SQL files through MySQL Workbench.

### 3. Configure the backend

Open a Git Bash terminal in the project root:

```bash
cd server
cp .env.example .env
```

Edit `server/.env` and update the database credentials and JWT secrets.

Example:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=inventory_management

JWT_SECRET=replace_with_a_random_secret_of_at_least_32_characters
JWT_EXPIRES_IN=15m

JWT_REFRESH_SECRET=replace_with_a_different_random_secret_of_at_least_32_characters
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173
```

Configuration notes:

- `DB_PASSWORD` must match your MySQL user's password.
- `JWT_SECRET` and `JWT_REFRESH_SECRET` must each be at least 32 characters.
- The access-token and refresh-token secrets must be different.
- Keep `.env` private. Do not commit it to the repository.

Install backend dependencies:

```bash
npm install
```

Start the backend in development mode:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Verify that it is running by opening:

```text
http://localhost:5000/api/health
```

A successful response should look like:

```json
{
  "success": true,
  "message": "Inventory API is running"
}
```

### 4. Configure the frontend

Open a second Git Bash terminal from the project root:

```bash
cd client
cp .env.example .env
```

The example frontend environment file contains:

```env
VITE_API_URL=http://localhost:5000/api
```

Update this value if your backend is running at a different address.

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite. By default, it is:

```text
http://localhost:5173
```

## Running the Application

Run the backend and frontend in separate terminals:

**Terminal 1 — Backend**

```bash
cd server
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd client
npm run dev
```

Ensure MySQL is running before starting the backend.

## Available Scripts

### Backend (`server/`)

| Command | Description |
| --- | --- |
| `npm install` | Install backend dependencies |
| `npm run dev` | Start the backend with Nodemon |
| `npm start` | Start the backend with Node.js |

### Frontend (`client/`)

| Command | Description |
| --- | --- |
| `npm install` | Install frontend dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## API Documentation

The backend exposes REST API endpoints under:

```text
http://localhost:5000/api
```

Refer to the API documentation in the project's documentation files for endpoint methods, access levels, request formats, and expected responses.

## Authentication and Initial Admin Setup

The application supports `admin` and `staff` roles. Staff registration is protected and can only be performed by an authenticated admin. The repository's sample seed file inserts categories, suppliers, and products; it does **not** create an admin user or provide default login credentials.

Before signing in for the first time, make sure an admin account has been provisioned using the project's approved admin-creation process. Do not assume default credentials.

## Troubleshooting

### `mysql: command not found`

MySQL's command-line client is not available in the current terminal PATH. Add the MySQL Server `bin` directory to the Windows PATH, reopen Git Bash, or import the SQL files using MySQL Workbench.

### Backend cannot connect to MySQL

- Confirm that MySQL Server is running.
- Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `server/.env`.
- Confirm that the database schema has been imported.

### Backend reports missing environment variables

Make sure `server/.env` exists and contains all required variables. Both JWT secrets must be different and at least 32 characters long.

### Frontend cannot reach the API

- Confirm that the backend is running.
- Check `VITE_API_URL` in `client/.env`.
- Restart the Vite development server after changing environment variables.

## Security Notes

- Never commit `.env` files or real credentials.
- Use strong, unique JWT secrets.
- Use HTTPS and production-grade environment variables when deploying.
- Do not use development credentials in production.
