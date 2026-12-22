# Database Setup and Seeding

This directory contains the database schema, migrations, and seed
scripts used to initialize and populate the Inventory Management System.

The application uses MySQL for local development and TiDB Cloud for the
deployed database. Both are accessed through the MySQL-compatible
`mysql2` driver.

## 1. Directory Structure

``` text
server/
├── database/
│   ├── README.md
│   ├── schema.sql
│   ├── seed.sql
│   ├── migrations/
│   │   └── 001_refine_stock_transactions.sql
│   └── seeds/
│       ├── users.seed.js
│       ├── categories.seed.js
│       ├── suppliers.seed.js
│       ├── products.seed.js
│       └── transactions.seed.js
└── scripts/
    └── create-admin.js
```

## 2. Database Initialization

### Step 1: Create the database

Create the target database if it does not already exist, then select it
before executing the schema.

For example:

``` sql
CREATE DATABASE inventory_management;
USE inventory_management;
```

### Step 2: Apply the base schema

Execute `schema.sql` against the target database. It creates the
following tables:

  Table                  Purpose
  ---------------------- ---------------------------------------------
  `users`                Administrator and staff accounts
  `categories`           Product categories
  `suppliers`            Supplier information
  `products`             Product details, pricing, and current stock
  `stock_transactions`   Stock movement history

The schema defines primary keys, foreign keys, indexes, and database
constraints.

### Step 3: Configure the environment

Configure the database connection in the appropriate environment file:

-   Local development: `server/.env`
-   Production: `server/.env.production`

The database connection requires:

``` env
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=inventory_management
```

For TiDB Cloud, use the connection details provided by TiDB and enable
TLS through the application's database configuration. Do not disable
certificate verification to work around connection errors.

Keep environment files and credentials out of version control.

## 3. Initial Administrator Creation

The first administrator account is created using:

``` text
server/scripts/create-admin.js
```

This is a bootstrap script and is intentionally separate from the demo
user seeder.

It reads the following environment variables:

``` env
ADMIN_NAME=
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

The script:

1.  Validates the administrator's name, email, and password.
2.  Checks whether an account with the supplied email already exists.
3.  Hashes the password using `bcryptjs` with a cost factor of 12.
4.  Creates the account with the `admin` role.

Run it from the `server` directory after configuring the appropriate
environment:

``` bash
NODE_ENV=production node scripts/create-admin.js
```

The script refuses to create an account if the email already exists. It
does not create the additional demo staff accounts.

## 4. Database Migration

### Migration 001 --- Refine Stock Transactions

File:

``` text
database/migrations/001_refine_stock_transactions.sql
```

This migration refines the `stock_transactions` table and its quantity
validation rules.

It makes three changes:

1.  **Increases the quantity-change range.** Changes `quantity_change`
    from `INT` to `BIGINT`.

2.  **Enforces transaction direction.** Adds the
    `chk_transaction_direction` constraint:

    -   `IN` transactions must have a positive `quantity_change`.
    -   `OUT` transactions must have a negative `quantity_change`.
    -   `ADJUSTMENT` transactions must have a non-zero
        `quantity_change`.

3.  **Strengthens quantity consistency validation.** Recreates
    `chk_transaction_quantities` to enforce:

    ``` text
    new_quantity = previous_quantity + quantity_change
    ```

    The constraint uses decimal casts for the arithmetic comparison.

Apply this migration after the base schema has been created:

``` bash
# Run from the server directory; use your configured MySQL/TiDB client.
mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p "$DB_NAME" < database/migrations/001_refine_stock_transactions.sql
```

This is a one-time migration. It should not be executed again after it
has already been applied, because it modifies an existing constraint and
adds a named constraint.

## 5. Demo Data Seeding

The JavaScript seed scripts are located in:

``` text
database/seeds/
```

They populate the database with sample users, categories, suppliers,
products, and stock transaction history.

### Available seed scripts

  -----------------------------------------------------------------------
  Script                              Purpose
  ----------------------------------- -----------------------------------
  `categories.seed.js`                Creates the product categories used
                                      by the demo catalog

  `suppliers.seed.js`                 Creates sample suppliers

  `products.seed.js`                  Generates sample products linked to
                                      categories and suppliers

  `users.seed.js`                     Creates additional demo
                                      administrator and staff accounts

  `transactions.seed.js`              Generates stock movement history
                                      for the seeded products
  -----------------------------------------------------------------------

### Seeding order

Run the seed scripts in this order:

1.  Categories
2.  Suppliers
3.  Products
4.  Users
5.  Stock transactions

Products depend on categories and suppliers. Stock transactions depend
on products and users.

Run commands from the `server` directory:

``` bash
NODE_ENV=production npm run seed:categories
NODE_ENV=production npm run seed:suppliers
NODE_ENV=production npm run seed:products
NODE_ENV=production npm run seed:users
NODE_ENV=production npm run seed:transactions
```

Use the environment-loading approach configured for the project so that
the commands connect to the intended database. Verify the target
database before running any production seed command.

### User seeding

The demo user seeder reads the `SEED_USER_PASSWORD` environment
variable:

``` env
SEED_USER_PASSWORD=
```

All newly created demo accounts use this configured password. The
password is hashed using `bcryptjs` before it is stored.

Existing accounts with matching email addresses are skipped rather than
overwritten. The production guard in this seeder was intentionally
bypassed for the initial demo-data population; therefore, run it only
when you deliberately intend to create the demo accounts in the
configured database.

The initial administrator created by `create-admin.js` is a separate
account and is not part of the demo user list unless its email matches
one of the seeded demo addresses.

### Product seeding

The product seeder generates 243 products using the categories defined
by `categories.seed.js` and active suppliers present in the database.

The generated product distribution is:

  Classification          Count
  ------------------- ---------
  Healthy stock             155
  Low stock                  44
  Out of stock               24
  Inactive products          20
  **Total**             **243**

The seeder uses SKUs in the `STF-PRD-0001` to `STF-PRD-0243` range.
Existing SKUs are skipped to avoid duplicate product insertion.

### Stock transaction seeding

The transaction seeder generates 1,500 stock transaction records:

  Transaction type         Count
  ------------------ -----------
  `IN`                       750
  `OUT`                      600
  `ADJUSTMENT`               150
  **Total**            **1,500**

The seeder:

-   Establishes an opening transaction history for all 243 products.
-   Generates stock movements while preserving each product's existing
    final quantity.
-   Uses existing active users as transaction creators.
-   Validates chronological stock balances and transaction quantity
    transitions.
-   Prevents negative stock quantities.
-   Checks transaction counts and product-history coverage before
    committing.

The transaction seeder is intended for initial demo-data population. It
refuses to run if stock transaction records already exist, so do not
rerun it after successful seeding.

## 6. Verified Production Seed Data

The deployed TiDB database was populated and verified with the following
records:

  Entity                 Verified count
  -------------------- ----------------
  Users                              10
  Categories                         10
  Suppliers                          26
  Products                          243
  Stock transactions              1,500

The 10 users comprise the initial administrator and the additional demo
accounts.

### Product stock distribution

  Classification        Count
  ------------------- -------
  Healthy stock           155
  Low stock                44
  Out of stock             24
  Inactive products        20

### Transaction distribution

  Transaction type     Count
  ------------------ -------
  `IN`                   750
  `OUT`                  600
  `ADJUSTMENT`           150

### Data integrity checks

The production database was checked for:

-   Duplicate user emails, supplier names, supplier emails, and product
    SKUs.
-   Valid product-to-category and product-to-supplier references.
-   Valid transaction references to products and users.
-   Valid transaction quantity transitions.
-   Chronological transaction consistency.
-   Agreement between each product's latest transaction quantity and its
    current stock quantity.

The verification queries passed for the deployed seed dataset. The
latest-transaction quantity comparison returned no mismatches.

## 7. Important Notes

-   Back up the database before applying schema changes, migrations, or
    seed scripts.
-   Confirm the target database and environment before running commands.
-   Never commit `.env`, `.env.production`, or database credentials.
-   The initial administrator script is a bootstrap utility, not a
    routine demo-data seeder.
-   Seed scripts populate data; they are not substitutes for schema
    migrations.
-   The transaction seeder is intended for a fresh transaction table and
    should not be rerun after successful population.
-   Review the current seed scripts before using them against an
    existing database.
