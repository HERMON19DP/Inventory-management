5.1 API conventions
Base URL:
http://localhost:5000/api


All protected routes require:
Authorization: Bearer <JWT_TOKEN>


Use JSON for request and response bodies, except CSV export.

Standard successful response:
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": 1
  }
}


Standard error response:
{
  "success": false,
  "message": "Insufficient stock",
  "errors": []
}


5.2 Authentication APIs
Method	Endpoint	Access
POST	/auth/login	Public
GET	/auth/me	Admin, Staff
Login request:
{
  "email": "admin@example.com",
  "password": "AdminPassword123"
}


Login response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}


The JWT should contain the user ID and role. The backend should still check whether the user is active when validating protected requests.
5.3 Dashboard APIs
Method	Endpoint	Access
GET	/dashboard/stats	Admin, Staff
GET	/dashboard/recent-transactions	Admin, Staff
Stats response:
{
  "success": true,
  "data": {
    "totalProducts": 6,
    "totalSuppliers": 3,
    "availableStock": 177,
    "lowStockProducts": 2,
    "outOfStockProducts": 1
  }
}


Here:
- totalProducts counts active products.
- availableStock is the sum of their quantities.
- lowStockProducts counts products where quantity is greater than zero and less than or equal to minimum stock.
- outOfStockProducts counts products with zero quantity.
Low-stock and out-of-stock counts are mutually exclusive.
5.4 Product APIs
Method	Endpoint	Access
GET	/products	Admin, Staff
GET	/products/:id	Admin, Staff
POST	/products	Admin
PUT	/products/:id	Admin
DELETE	/products/:id	Admin
GET products should support:
GET /api/products?search=mouse
GET /api/products?category=1
GET /api/products?status=low-stock
GET /api/products?page=1&limit=10


Create product request:
{
  "name": "Wireless Mouse",
  "sku": "ELEC-004",
  "category_id": 1,
  "supplier_id": 1,
  "purchase_price": 350,
  "selling_price": 599,
  "quantity": 50,
  "min_stock": 10
}


A product's initial quantity can be supplied during creation. If it is nonzero, we'll record an initial stock transaction with type ADJUSTMENT, previous quantity zero, and new quantity equal to the initial quantity.

Product updates should not silently modify quantity. Quantity changes belong to stock management APIs.

DELETE means soft deactivation, not physical deletion.
5.5 Category APIs
Method	Endpoint	Access
GET	/categories	Admin, Staff
POST	/categories	Admin
PUT	/categories/:id	Admin
DELETE	/categories/:id	Admin
5.6 Supplier APIs
Method	Endpoint	Access
GET	/suppliers	Admin, Staff
GET	/suppliers/:id	Admin, Staff
POST	/suppliers	Admin
PUT	/suppliers/:id	Admin
DELETE	/suppliers/:id	Admin
Supplier creation request:
{
  "name": "TechSource India",
  "email": "sales@techsource.example",
  "phone": "9876543210",
  "address": "Chennai, India"
}


5.7 Stock management APIs
This is the most important API group.
Method	Endpoint	Access
POST	/stock/in	Admin, Staff
POST	/stock/out	Admin, Staff
POST	/stock/adjust	Admin
GET	/stock/history	Admin, Staff
Stock-in request:
{
  "product_id": 1,
  "quantity": 20,
  "notes": "New supplier delivery"
}


Stock-out request:
{
  "product_id": 1,
  "quantity": 5,
  "notes": "Sales order"
}


Stock-adjustment request:
{
  "product_id": 1,
  "new_quantity": 40,
  "notes": "Physical stock verification"
}


The backend calculates the difference between current and new quantity.

Stock history filters:
GET /api/stock/history?product_id=1
GET /api/stock/history?type=IN
GET /api/stock/history?type=OUT
GET /api/stock/history?page=1&limit=20


Every stock operation must:
1. Validate the user and permissions.
2. Start a MySQL transaction.
3. Lock the product row.
4. Calculate and validate the new quantity.
5. Update the product.
6. Insert the transaction history.
7. Commit both changes together.
5.8 Reports APIs
Method	Endpoint	Access
GET	/reports/current-stock	Admin, Staff
GET	/reports/transactions	Admin, Staff
GET	/reports/export	Admin, Staff
CSV export:
GET /api/reports/export


The response should have:
Content-Type: text/csv
Content-Disposition: attachment; filename="products.csv"


5.9 API permission matrix
Module	Admin	Staff
Dashboard	Full	View
Products	CRUD	View
Categories	CRUD	View
Suppliers	CRUD	View
Stock In	Yes	Yes
Stock Out	Yes	Yes
Stock Adjustment	Yes	No
Stock History	View	View
Reports	Full	View