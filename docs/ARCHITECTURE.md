# System Architecture

## 1. Overview

The Inventory Management System is a full-stack web application for managing products, categories, suppliers, stock movements, inventory alerts, and reports.

The application follows a client-server architecture:

- **Frontend:** React application that provides the user interface.
- **Backend:** Node.js and Express REST API that handles authentication, authorization, validation, and business logic.
- **Database:** MySQL-compatible relational database. The application uses MySQL for local development and TiDB Cloud for deployment.

The frontend communicates with the backend through HTTP requests. Protected API endpoints require a valid JWT access token.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router |
| API communication | Axios |
| Backend | Node.js, Express.js |
| Database access | mysql2 |
| Database | MySQL / TiDB Cloud |
| Authentication | JSON Web Tokens (JWT) |
| Password security | bcryptjs |
| Deployment | Vercel (frontend and backend), TiDB Cloud (database) |

## 3. High-Level Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[React Frontend]
    B --> C[Axios API Client]
    C --> D[Express REST API]
    D --> E[Authentication Middleware]
    E --> F[Role Authorization and Request Validation]
    F --> G[Route Controllers]
    G --> H[Service Layer]
    H --> I[(MySQL / TiDB Database)]
    I --> H
    H --> G
    G --> C
    C --> B
```

The frontend is responsible for rendering pages and collecting user input. The backend is responsible for enforcing access rules and applying business logic. Database operations are performed by backend services.

## 4. Frontend Structure

The frontend is organized by pages, shared components, context, routes, and API services.

```text
client/
└── src/
    ├── components/
    │   ├── categories/
    │   ├── dashboard/
    │   ├── layout/
    │   ├── products/
    │   ├── reports/
    │   └── stock/
    ├── context/
    │   └── AuthContext.jsx
    ├── pages/
    ├── routes/
    │   └── ProtectedRoute.jsx
    ├── services/
    ├── App.jsx
    └── main.jsx
```

### Main frontend responsibilities

- **Pages:** Render the application screens, including Dashboard, Products, Categories, Suppliers, Stock Operations, Stock Alerts, Reports, and Profile.
- **Components:** Provide reusable UI elements and feature-specific components.
- **AuthContext:** Makes authentication state and user information available across the application.
- **ProtectedRoute:** Restricts access to authenticated application routes.
- **Services:** Centralize communication with backend API endpoints.
- **App.jsx:** Defines the application's route structure.

## 5. Backend Structure

The backend uses feature-based modules. Each module groups the routes, controllers, services, and validation logic for a specific domain.

```text
server/
├── database/
│   ├── migrations/
│   ├── seeds/
│   ├── schema.sql
│   └── README.md
├── scripts/
│   └── create-admin.js
└── src/
    ├── config/
    │   ├── db.js
    │   └── env.js
    ├── middleware/
    │   ├── auth.middleware.js
    │   ├── authorize.middleware.js
    │   ├── error.middleware.js
    │   ├── notFound.middleware.js
    │   └── validate.middleware.js
    ├── modules/
    │   ├── auth/
    │   ├── products/
    │   ├── categories/
    │   ├── suppliers/
    │   ├── stock/
    │   ├── dashboard/
    │   ├── alerts/
    │   └── reports/
    ├── app.js
    └── server.js
```

### Backend responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and attach middleware. |
| Middleware | Handle authentication, role authorization, request validation, and errors. |
| Controllers | Receive requests, call services, and return HTTP responses. |
| Services | Implement business rules and coordinate database operations. |
| Config | Configure the database connection and validate environment variables. |
| Database scripts | Create the initial database structure, apply migrations, seed data, and create the first administrator. |

## 6. Application Modules

| Module | Responsibility |
|---|---|
| Auth | Login, registration, token refresh, logout, and profile operations. |
| Products | Product creation, listing, viewing, updating, and deactivation. |
| Categories | Category management. |
| Suppliers | Supplier management. |
| Stock | Stock In, Stock Out, Stock Adjustment, and transaction history. |
| Dashboard | Inventory summary metrics and recent transactions. |
| Alerts | Low-stock and out-of-stock alerts. |
| Reports | Current stock reports, stock history, and CSV export. |

## 7. Authentication and Authorization

The application uses JWT-based authentication and role-based access control.

### Authentication flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant API as Express API
    participant Auth as Auth Middleware
    participant DB as Database

    User->>Frontend: Enter login credentials
    Frontend->>API: POST /api/auth/login
    API->>DB: Find user and verify password
    DB-->>API: User record
    API-->>Frontend: Access token and refresh token
    Frontend-->>User: Open application

    User->>Frontend: Perform protected action
    Frontend->>API: Request with Bearer access token
    API->>Auth: Verify access token
    Auth->>DB: Check active user
    DB-->>Auth: User record
    Auth-->>API: Authenticated user
    API-->>Frontend: Requested response
```

For protected requests, the frontend sends the access token in the `Authorization` header:

```http
Authorization: Bearer <access_token>
```

The authentication middleware verifies the token and checks that the associated user is active. Role-based authorization middleware then restricts access to endpoints that require a particular role.

### Roles

The current application uses two roles:

- **Admin:** Can manage users and master data, including products, categories, and suppliers. Admins can also perform stock adjustments.
- **Staff:** Can access permitted inventory views and perform Stock In and Stock Out operations.

The backend enforces permissions. Hiding or disabling a frontend action alone is not considered authorization.

## 8. Database Design

The application uses a relational database with the following primary tables:

| Table | Purpose |
|---|---|
| `users` | Stores user accounts, roles, and authentication-related information. |
| `categories` | Stores product categories. |
| `suppliers` | Stores supplier information. |
| `products` | Stores product details, pricing, stock quantity, and minimum stock level. |
| `stock_transactions` | Stores the history of stock movements and adjustments. |

### Main relationships

- A category can be associated with multiple products.
- A supplier can be associated with multiple products.
- A product can have multiple stock transactions.
- A stock transaction records the product, transaction type, quantity change, previous quantity, and resulting quantity, along with other transaction details.

The database schema and setup instructions are documented in [`database/README.md`](../server/database/README.md).

## 9. Stock Transaction Flow

Stock operations are handled by the backend so that stock quantities and transaction history remain consistent.

The general flow is:

1. Receive and validate the stock operation request.
2. Retrieve the target product and its current stock quantity.
3. Validate the requested quantity and operation.
4. Calculate the resulting stock quantity.
5. Prevent an operation that would result in negative stock.
6. Update the product's stock quantity.
7. Record the stock movement in the transaction history.
8. Commit the database operation, or roll it back if an error occurs.

Stock In increases available quantity. Stock Out decreases available quantity. Stock Adjustment records an administrative correction to the stock quantity.

## 10. API Communication

The frontend communicates with the backend using REST endpoints and JSON request/response bodies.

- The API is organized under the `/api` prefix.
- Protected endpoints require a Bearer access token.
- The backend validates incoming requests and applies role permissions.
- Report export endpoints can return CSV data.

See the [API documentation](./Inventory_Management_API_Documentation.md) for endpoint details, request formats, and response examples.

## 11. Database Migrations and Seed Data

The database setup is maintained separately from application source code.

- `schema.sql` defines the initial database structure.
- The migration in `database/migrations/` applies the subsequent stock-transaction schema changes.
- Seed scripts populate categories, suppliers, products, users, and transaction history.
- `scripts/create-admin.js` creates the first administrator account.

Refer to the [Database README](../server/database/README.md) for the exact setup order and commands.

## 12. Deployment Architecture

The deployed application uses:

- **Frontend:** Vercel
- **Backend API:** Vercel
- **Database:** TiDB Cloud

The frontend is configured with the deployed backend API URL. The backend reads its database connection and security settings from environment variables. Secrets and database credentials should be configured in the deployment platform and should not be committed to source control.
