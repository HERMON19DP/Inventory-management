# User Guide

## 1. Introduction

The Inventory Management System helps administrators and staff manage products, suppliers, categories, stock movements, inventory alerts, and reports.

The available actions depend on the user's role.

## 2. User Roles

The application currently supports two roles:

| Feature | Admin | Staff |
|---|:---:|:---:|
| View dashboard | Yes | Yes |
| View products | Yes | Yes |
| Create, edit, and deactivate products | Yes | No |
| Manage categories | Yes | No |
| Manage suppliers | Yes | No |
| Perform Stock In | Yes | Yes |
| Perform Stock Out | Yes | Yes |
| Perform Stock Adjustment | Yes | No |
| View stock transaction history | Yes | Yes |
| View stock alerts | Yes | Yes |
| View reports and export data | Yes | Yes |
| Register staff accounts | Yes | No |
| View and update own profile | Yes | Yes |

Access is enforced by the backend as well as the frontend.

## 3. Logging In

1. Open the Inventory Management System.
2. Enter your registered email address and password.
3. Select **Login**.
4. After successful authentication, the application opens the dashboard.

If login fails, check that the email and password are correct. If the problem continues, contact an administrator.

## 4. Dashboard

The dashboard provides an overview of inventory status.

Depending on the data available, the dashboard displays summary information such as:

- **Total Products:** Total number of products.
- **Active Products:** Products currently active in the system.
- **Low Stock:** Products whose stock has reached or fallen below their configured minimum stock level, excluding out-of-stock products where shown separately.
- **Out of Stock:** Products with zero available quantity.
- **Recent Transactions:** A summary of recent stock movements.

Use the dashboard to identify inventory that may need attention.

## 5. Product Management

Open **Products** from the navigation menu to view the product list.

### Viewing products

The product list provides access to product information such as:

- Product name and SKU
- Category
- Supplier
- Purchase and selling prices
- Available quantity
- Minimum stock level
- Product status

Use the available search and filtering controls to locate products.

### Adding a product

Administrators can add products.

1. Open **Products**.
2. Select the option to add a product.
3. Enter the required product details.
4. Select the appropriate category and supplier.
5. Enter pricing, initial quantity, and minimum stock information as requested by the form.
6. Save the product.

Review the entered details before saving.

### Editing a product

1. Open the product list.
2. Select the product to edit.
3. Open its edit action.
4. Update the required fields.
5. Save the changes.

### Deactivating a product

Administrators can deactivate products that should no longer be available for normal use. Deactivation is used instead of treating the product as if its historical records never existed.

## 6. Category Management

Open **Categories** to view and manage product categories.

Administrators can create, update, and manage categories using the available actions on the page. Categories help organize products and make inventory easier to browse and report on.

When assigning a category to a product, choose the category that best represents the product.

## 7. Supplier Management

Open **Suppliers** to view supplier records.

Administrators can add suppliers, update supplier information, and deactivate suppliers when they are no longer active.

Supplier records help associate products with their sources and make supplier information available while managing inventory.

## 8. Stock Management

Open **Stock Operations** to record inventory movements.

The system supports three operation types:

### 8.1 Stock In

Use Stock In when additional units are received.

1. Open **Stock Operations**.
2. Select **Stock In**.
3. Select the product.
4. Enter the quantity received.
5. Enter any other required transaction information.
6. Submit the operation.

The received quantity is added to the product's available stock.

### 8.2 Stock Out

Use Stock Out when units are issued, sold, or otherwise removed from available inventory.

1. Open **Stock Operations**.
2. Select **Stock Out**.
3. Select the product.
4. Enter the quantity to remove.
5. Enter any other required transaction information.
6. Submit the operation.

The system prevents a Stock Out operation from reducing available stock below zero.

### 8.3 Stock Adjustment

Use Stock Adjustment to correct a product's recorded stock quantity when a physical count or other verification identifies a discrepancy.

1. Open **Stock Operations**.
2. Select **Stock Adjustment**.
3. Select the product.
4. Enter the adjustment details requested by the form.
5. Provide a reason or note if the form requires it.
6. Submit the adjustment.

Stock Adjustment is restricted to Admin users.

## 9. Stock Transaction History

The transaction history records stock movements and adjustments.

Each record represents a stock operation and includes information such as the product, transaction type, quantity change, and resulting stock quantity.

Common transaction types are:

- **IN:** Stock added to inventory.
- **OUT:** Stock removed from inventory.
- **ADJUSTMENT:** A correction to the recorded stock quantity.

Use the available filters and search controls to find relevant transaction records.

## 10. Stock Alerts

Open **Stock Alerts** to review products that need inventory attention.

The system identifies:

- **Low Stock:** A product has a positive quantity that is at or below its minimum stock level.
- **Out of Stock:** A product has zero available quantity.

Review these alerts regularly and use Stock In when additional inventory is received.

## 11. Reports

Open **Reports** to review inventory information.

The reporting area includes:

- **Current Stock Report:** A view of current product inventory.
- **Stock History:** A view of stock movement history.
- **CSV Export:** An option to export supported report data for use in spreadsheet applications.

Use the available report filters to narrow the information before reviewing or exporting it.

## 12. Profile

Open **Profile** to view or update your own account information.

Only update information that belongs to your account. Account access and role permissions are managed through the application's authentication and authorization rules.

## 13. Good Practices

- Record stock movements when they occur so that the inventory quantity remains accurate.
- Use Stock Out for normal stock removal rather than directly editing a product quantity.
- Use Stock Adjustment only when a correction is necessary, and provide a clear reason when prompted.
- Review low-stock and out-of-stock alerts regularly.
- Check product, category, and supplier details before saving changes.
- Do not share your login credentials.
- Sign out when using a shared computer.

## 14. Troubleshooting

| Issue | What to check |
|---|---|
| Unable to log in | Verify the email address and password, and confirm that the account is active. |
| A page or action is unavailable | Your role may not have permission to access it. Contact an administrator if access is required. |
| Product or supplier is not available in a selection list | Check whether the record exists and is active. |
| Stock Out is rejected | Confirm that the requested quantity does not exceed the available stock. |
| A report is empty | Review the selected filters and date range, if applicable. |
| A request fails unexpectedly | Refresh the page and try again. If the issue persists, report it to the system administrator. |

For technical setup, database configuration, and seed instructions, refer to the [main project README](./README.md) and [database documentation](../server/database/README.md).
