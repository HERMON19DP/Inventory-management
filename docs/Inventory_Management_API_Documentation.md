# Inventory Management System

## API Documentation

- **Repository:** `HERMON19DP/Inventory-management`
- **API version:** Current `main` branch
- **Base URL:** `http://localhost:5000/api`
- **Authentication:** Protected endpoints use `Authorization: Bearer <ACCESS_TOKEN>` unless otherwise noted.

> **Note:** Response bodies are representative examples based on the current route/controller implementation. Database-generated IDs, timestamps, and record values will vary. Error responses are included where their format is defined by the API middleware.

## Common Error Response

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation message."
    }
  ]
}
```

Validation errors return HTTP 400. Other application errors use the status code assigned by the API; production server errors may return "Internal server error".

## 1. Health

### Health Check

| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/health` |
| **Access** | Public |
| **Description** | Checks whether the API server is running. |

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Inventory API is running"
}
```

Response format: The health route is public. The exact response message should be confirmed against the current app.js handler.

## 2. Authentication

### Register Staff Account
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/auth/register` |
| **Access** | Admin |
| **Description** | Creates a staff user account. |

#### Request

**Headers:** Authorization: Bearer `<ACCESS_TOKEN>`

**Body:**

```json
{
  "name": "Alex Smith",
  "email": "alex@example.com",
  "password": "Password123"
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Staff account created successfully.",
  "data": {
    "user": {
      "id": 12,
      "name": "Alex Smith",
      "email": "alex@example.com",
      "role": "staff"
    }
  }
}
```

### Login
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/auth/login` |
| **Access** | Public |
| **Description** | Authenticates a user and returns authentication tokens. |

#### Request

**Body:**

```json
{
  "email": "admin@example.com",
  "password": "Password123"
}
```

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "accessToken": "<ACCESS_TOKEN>",
    "refreshToken": "<REFRESH_TOKEN>",
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

### Refresh Tokens
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/auth/refresh` |
| **Access** | Public |
| **Description** | Issues refreshed authentication tokens using a valid refresh token. |

#### Request

**Body:**

```json
{
  "refreshToken": "<REFRESH_TOKEN>"
}
```

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Token refreshed successfully.",
  "data": {
    "accessToken": "<NEW_ACCESS_TOKEN>",
    "refreshToken": "<NEW_REFRESH_TOKEN>"
  }
}
```

### Logout
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/auth/logout` |
| **Access** | Public (no auth middleware) |
| **Description** | Returns a logout confirmation. The client is responsible for clearing stored tokens. |

#### Request

**Body:** No request body required.

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Logout successful. Clear stored tokens on the client."
}
```

### Get Current User
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/auth/me` |
| **Access** | Admin / Staff |
| **Description** | Returns the authenticated user's profile. |

#### Request

**Headers:** Authorization: Bearer `<ACCESS_TOKEN>`

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

### Admin Authorization Check
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/auth/admin-check` |
| **Access** | Admin |
| **Description** | Checks whether the authenticated user has the admin role. |

#### Request

**Headers:** Authorization: Bearer `<ACCESS_TOKEN>`

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Admin authorization successful."
}
```

## 3. Products

### List Products
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/products` |
| **Access** | Admin / Staff |
| **Description** | Returns products with optional search, filters, and pagination. |

#### Request

**Query parameters:** search, category, supplier, activity

(active|inactive|all), status (low-stock|out-of-stock|in-stock),

page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 101,
        "name": "Wireless Mouse",
        "sku": "WM-001",
        "category_id": 2,
        "supplier_id": 3,
        "purchase_price": "450.00",
        "selling_price": "699.00",
        "quantity": 25,
        "min_stock": 5,
        "is_active": true
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### Get Product
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/products/:id` |
| **Access** | Admin / Staff |
| **Description** | Returns one product by its ID. |

#### Request

**Path parameter:** id --- positive product ID

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "product": {
      "id": 101,
      "name": "Wireless Mouse",
      "sku": "WM-001",
      "category_id": 2,
      "supplier_id": 3,
      "purchase_price": "450.00",
      "selling_price": "699.00",
      "quantity": 25,
      "min_stock": 5,
      "is_active": true
    }
  }
}
```

### Create Product
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/products` |
| **Access** | Admin |
| **Description** | Creates a product. |

#### Request

**Body:**

```json
{
  "name": "Wireless Mouse",
  "sku": "WM-001",
  "category_id": 2,
  "supplier_id": 3,
  "purchase_price": 450,
  "selling_price": 699,
  "quantity": 25,
  "min_stock": 5
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Product created successfully.",
  "data": {
    "product": {
      "id": 101,
      "name": "Wireless Mouse",
      "sku": "WM-001",
      "category_id": 2,
      "supplier_id": 3,
      "purchase_price": "450.00",
      "selling_price": "699.00",
      "quantity": 25,
      "min_stock": 5,
      "is_active": true
    }
  }
}
```

### Update Product
| Field | Details |
|---|---|
| **Method** | `PUT` |
| **Endpoint** | `/products/:id` |
| **Access** | Admin |
| **Description** | Updates product details. |

#### Request

**Path parameter:** id --- positive product ID

**Body:**

```json
{
  "name": "Wireless Mouse Pro",
  "sku": "WM-002",
  "category_id": 2,
  "supplier_id": 3,
  "purchase_price": 500,
  "selling_price": 799,
  "min_stock": 8
}
```

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Product updated successfully.",
  "data": {
    "product": {
      "id": 101,
      "name": "Wireless Mouse Pro",
      "sku": "WM-002",
      "category_id": 2,
      "supplier_id": 3,
      "purchase_price": "500.00",
      "selling_price": "799.00",
      "quantity": 25,
      "min_stock": 8,
      "is_active": true
    }
  }
}
```

### Deactivate Product
| Field | Details |
|---|---|
| **Method** | `DELETE` |
| **Endpoint** | `/products/:id` |
| **Access** | Admin |
| **Description** | Deactivates a product by ID. |

#### Request

**Path parameter:** id --- positive product ID

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Product deactivated successfully."
}
```

## 4. Categories

### List Categories
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/categories` |
| **Access** | Admin / Staff |
| **Description** | Returns categories with optional status/search filters and pagination. |

#### Request

**Query parameters:** search, status (active|inactive|all), page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": 2,
        "name": "Electronics",
        "description": "Electronic goods",
        "is_active": true,
        "active_product_count": 8
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### Get Category Statistics
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/categories/stats` |
| **Access** | Admin / Staff |
| **Description** | Returns category counts grouped by active status. |

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "stats": {
      "total_categories": 12,
      "active_categories": 10,
      "inactive_categories": 2
    }
  }
}
```

### Get Category Details
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/categories/:id` |
| **Access** | Admin / Staff |
| **Description** | Returns category information, product summary, and associated products. |

#### Request

**Path parameter:** id --- positive category ID Query parameters: search,

page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "category": {
      "id": 2,
      "name": "Electronics",
      "description": "Electronic goods",
      "is_active": true
    },
    "summary": {
      "total_products": 8,
      "active_products": 7,
      "inactive_products": 1
    },
    "products": [
      {
        "id": 101,
        "name": "Wireless Mouse",
        "sku": "WM-001",
        "quantity": 25,
        "min_stock": 5,
        "is_active": true,
        "supplier_id": 3,
        "supplier_name": "ABC Supplies"
      }
    ],
    "pagination": {
      "total": 8,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### Create Category
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/categories` |
| **Access** | Admin |
| **Description** | Creates a category. |

#### Request

**Body:**

```json
{
  "name": "Electronics",
  "description": "Electronic goods"
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Category created successfully.",
  "data": {
    "category": {
      "id": 2,
      "name": "Electronics",
      "description": "Electronic goods",
      "is_active": true
    }
  }
}
```

### Update Category
| Field | Details |
|---|---|
| **Method** | `PUT` |
| **Endpoint** | `/categories/:id` |
| **Access** | Admin |
| **Description** | Updates a category. |

#### Request

**Path parameter:** id --- positive category ID

**Body:** {"name":"Computer

Accessories","description":"Computer peripherals and accessories"}

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Category updated successfully.",
  "data": {
    "category": {
      "id": 2,
      "name": "Computer Accessories",
      "description": "Computer peripherals and accessories",
      "is_active": true
    }
  }
}
```

### Update Category Status
| Field | Details |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/categories/:id/status` |
| **Access** | Admin |
| **Description** | Changes a category's active status. |

#### Request

**Path parameter:** id --- positive category ID

**Body:**

```json
{
  "is_active": false
}
```

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Category status updated successfully.",
  "data": {
    "category": {
      "id": 2,
      "name": "Electronics",
      "is_active": false
    }
  }
}
```

### Deactivate Category
| Field | Details |
|---|---|
| **Method** | `DELETE` |
| **Endpoint** | `/categories/:id` |
| **Access** | Admin |
| **Description** | Deactivates a category. |

#### Request

**Path parameter:** id --- positive category ID

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Category deactivated successfully."
}
```

## 5. Suppliers

### List Suppliers
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/suppliers` |
| **Access** | Admin / Staff |
| **Description** | Returns suppliers with optional search, status filters, and pagination. |

#### Request

**Query parameters:** search, status (active|inactive|all), page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "suppliers": [
      {
        "id": 3,
        "name": "ABC Supplies",
        "email": "contact@abc.example",
        "phone": "+91 9876543210",
        "address": "Chennai",
        "is_active": true,
        "product_count": 5,
        "active_product_count": 4
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### Get Supplier Statistics
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/suppliers/stats` |
| **Access** | Admin / Staff |
| **Description** | Returns total, active, and inactive supplier counts. |

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "total_suppliers": 15,
    "active_suppliers": 12,
    "inactive_suppliers": 3
  }
}
```

### Get Supplier
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/suppliers/:id` |
| **Access** | Admin / Staff |
| **Description** | Returns supplier details by ID. |

#### Request

**Path parameter:** id --- positive supplier ID

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "supplier": {
      "id": 3,
      "name": "ABC Supplies",
      "email": "contact@abc.example",
      "phone": "+91 9876543210",
      "address": "Chennai",
      "is_active": true,
      "product_count": 5,
      "active_product_count": 4
    }
  }
}
```

### Create Supplier
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/suppliers` |
| **Access** | Admin |
| **Description** | Creates a supplier. |

#### Request

**Body:**

```json
{
  "name": "ABC Supplies",
  "email": "contact@abc.example",
  "phone": "+91 9876543210",
  "address": "Chennai"
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Supplier created successfully.",
  "data": {
    "supplier": {
      "id": 3,
      "name": "ABC Supplies",
      "email": "contact@abc.example",
      "phone": "+91 9876543210",
      "address": "Chennai",
      "is_active": true
    }
  }
}
```

### Update Supplier
| Field | Details |
|---|---|
| **Method** | `PUT` |
| **Endpoint** | `/suppliers/:id` |
| **Access** | Admin |
| **Description** | Updates supplier details. |

#### Request

**Path parameter:** id --- positive supplier ID

**Body:**

```json
{
  "name": "ABC Supplies Pvt Ltd",
  "email": "support@abc.example",
  "phone": "+91 9876543210",
  "address": "Chennai"
}
```

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Supplier updated successfully.",
  "data": {
    "supplier": {
      "id": 3,
      "name": "ABC Supplies Pvt Ltd",
      "email": "support@abc.example",
      "phone": "+91 9876543210",
      "address": "Chennai",
      "is_active": true
    }
  }
}
```

### Deactivate Supplier
| Field | Details |
|---|---|
| **Method** | `DELETE` |
| **Endpoint** | `/suppliers/:id` |
| **Access** | Admin |
| **Description** | Deactivates a supplier. |

#### Request

**Path parameter:** id --- positive supplier ID

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "message": "Supplier deactivated successfully."
}
```

## 6. Stock Management

### Get Stock History
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/stock/history` |
| **Access** | Admin / Staff |
| **Description** | Returns stock transaction history. |

#### Request

**Query parameters:** product_id, supplier_id, type (IN|OUT|ADJUSTMENT),

page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": 501,
        "product_id": 101,
        "product_name": "Wireless Mouse",
        "sku": "WM-001",
        "user_id": 1,
        "user_name": "Admin",
        "transaction_type": "IN",
        "quantity_change": 10,
        "previous_quantity": 15,
        "new_quantity": 25,
        "notes": "New shipment"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### Stock In
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/stock/in` |
| **Access** | Admin / Staff |
| **Description** | Adds stock to a product. |

#### Request

**Body:**

```json
{
  "product_id": 101,
  "quantity": 10,
  "notes": "New shipment"
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Stock added successfully.",
  "data": {
    "transaction": {
      "transaction_id": 501,
      "product_id": 101,
      "product_name": "Wireless Mouse",
      "user_id": 1,
      "transaction_type": "IN",
      "quantity_change": 10,
      "previous_quantity": 15,
      "new_quantity": 25,
      "notes": "New shipment"
    }
  }
}
```

### Stock Out
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/stock/out` |
| **Access** | Admin / Staff |
| **Description** | Removes stock from a product. |

#### Request

**Body:**

```json
{
  "product_id": 101,
  "quantity": 3,
  "notes": "Customer order"
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Stock removed successfully.",
  "data": {
    "transaction": {
      "transaction_id": 502,
      "product_id": 101,
      "product_name": "Wireless Mouse",
      "user_id": 1,
      "transaction_type": "OUT",
      "quantity_change": -3,
      "previous_quantity": 25,
      "new_quantity": 22,
      "notes": "Customer order"
    }
  }
}
```

### Adjust Stock
| Field | Details |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/stock/adjust` |
| **Access** | Admin |
| **Description** | Sets a product's stock to a specified quantity. |

#### Request

**Body:**

```json
{
  "product_id": 101,
  "new_quantity": 20,
  "notes": "Physical count correction"
}
```

#### Expected Response (HTTP 201)

```json
{
  "success": true,
  "message": "Stock adjusted successfully.",
  "data": {
    "transaction": {
      "transaction_id": 503,
      "product_id": 101,
      "product_name": "Wireless Mouse",
      "user_id": 1,
      "transaction_type": "ADJUSTMENT",
      "quantity_change": -2,
      "previous_quantity": 22,
      "new_quantity": 20,
      "notes": "Physical count correction"
    }
  }
}
```

## 7. Dashboard

### Get Dashboard Statistics
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/dashboard/stats` |
| **Access** | Admin / Staff |
| **Description** | Returns inventory summary metrics for the dashboard. |

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "stats": {
      "total_products": 120,
      "total_suppliers": 15,
      "total_stock": 2450,
      "low_stock_products": 8,
      "out_of_stock_products": 3
    }
  }
}
```

### Get Recent Transactions
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/dashboard/recent-transactions` |
| **Access** | Admin / Staff |
| **Description** | Returns the latest stock transactions. |

#### Request

**Query parameters:** limit --- optional; integer from 1 to 50; defaults to

10

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": 503,
        "product_id": 101,
        "transaction_type": "ADJUSTMENT",
        "quantity_change": -2,
        "previous_quantity": 22,
        "new_quantity": 20,
        "created_at": "2026-12-21T08:30:00.000Z"
      }
    ]
  }
}
```

## 8. Stock Alerts

### Get Alert Summary
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/alerts/summary` |
| **Access** | Admin / Staff |
| **Description** | Returns a summary of inventory alert counts. |

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "totalAlerts": 11,
    "lowStock": 8,
    "outOfStock": 3
  }
}
```

The response envelope and field names are based on the current alert service.

### List Alerts
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/alerts` |
| **Access** | Admin / Staff |
| **Description** | Returns alerts with optional status, search, sorting, and pagination. |

#### Request

**Query parameters:** search, page, limit, status

(ALL|LOW_STOCK|OUT_OF_STOCK), sort (severity|name)

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "productId": 101,
        "name": "Wireless Mouse",
        "sku": "WM-001",
        "category": "Electronics",
        "quantity": 3,
        "minimumStock": 5,
        "shortage": 2,
        "status": "LOW_STOCK"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

The response envelope and alert fields are based on the current alert service.

### List Low-Stock Products
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/alerts/low-stock` |
| **Access** | Admin / Staff |
| **Description** | Returns products currently below their minimum stock threshold. |

#### Request

**Query parameters:** search, page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 101,
        "name": "Wireless Mouse",
        "sku": "WM-001",
        "quantity": 3,
        "min_stock": 5,
        "alert_type": "LOW_STOCK"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

The response envelope and product fields are based on the current alert service.

## 9. Reports

### Current Stock Report
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/reports/current-stock` |
| **Access** | Admin / Staff |
| **Description** | Returns current inventory data with optional filters and pagination. |

#### Request

**Query parameters:** search, categoryId, supplierId, status

(LOW_STOCK|OUT_OF_STOCK|IN_STOCK), page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 101,
        "name": "Wireless Mouse",
        "sku": "WM-001",
        "quantity": 25,
        "min_stock": 5,
        "category_name": "Electronics",
        "supplier_name": "ABC Supplies"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

The response envelope and report fields are based on the current report service.

### Stock History Report
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/reports/stock-history` |
| **Access** | Admin / Staff |
| **Description** | Returns stock movement history with optional filters. |

#### Request

**Query parameters:** type (ALL|IN|OUT|ADJUSTMENT), startDate, endDate

(YYYY-MM-DD), search, userId, page, limit

#### Expected Response (HTTP 200)

```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": 501,
        "product_id": 101,
        "product_name": "Wireless Mouse",
        "transaction_type": "IN",
        "quantity_change": 10,
        "previous_quantity": 15,
        "new_quantity": 25,
        "created_at": "2026-12-21T08:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

The response envelope and report fields are based on the current report service.

### Export Products CSV
| Field | Details |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/reports/export/products` |
| **Access** | Admin / Staff |
| **Description** | Downloads the current product stock report as a CSV file. |

#### Request

Query parameters: search, categoryId, supplierId, status (LOW_STOCK|OUT_OF_STOCK|IN_STOCK) Response format: Returns a CSV attachment, not JSON. Content-Type: text/csv; charset=utf-8.
Content-Disposition: attachment; filename="stockflow-products-YYYY-MM-DD.csv". The response includes a
UTF-8 BOM.

## Authentication and response notes

Protected endpoints expect: Authorization: Bearer
`<ACCESS_TOKEN>`. Admin-only endpoints reject Staff users.
Validation failures use HTTP 400 and the common error response shown near the beginning of this document. A missing or invalid access token normally results in an authentication error. The exact status and message depend on the authentication middleware. The examples are illustrative. For exact response field names in nested data returned by service methods, compare with the live response in Postman before treating the sample as a strict schema. Endpoint inventory: 37 routes across Health, Authentication, Products, Categories, Suppliers, Stock,
Dashboard, Alerts, and Reports.
