USE inventory_management;

INSERT INTO
    categories (NAME, description)
VALUES
    (
        'Electronics',
        'Electronic equipment and accessories'
    ),
    ('Stationery', 'Office and educational supplies'),
    ('Furniture', 'Office and home furniture'),
    ('Accessories', 'General accessories');

INSERT INTO
    suppliers (NAME, email, phone, address)
VALUES
    (
        'TechSource India',
        'sales@techsource.example',
        '9876543210',
        'Chennai, India'
    ),
    (
        'OfficeMart',
        'contact@officemart.example',
        '9876543211',
        'Bengaluru, India'
    ),
    (
        'FurniWorld',
        'sales@furniworld.example',
        '9876543212',
        'Hyderabad, India'
    );

INSERT INTO
    products (
        NAME,
        sku,
        category_id,
        supplier_id,
        purchase_price,
        selling_price,
        quantity,
        min_stock
    )
VALUES
    (
        'Wireless Mouse',
        'ELEC-001',
        1,
        1,
        350.00,
        599.00,
        50,
        10
    ),
    (
        'Mechanical Keyboard',
        'ELEC-002',
        1,
        1,
        1200.00,
        1799.00,
        8,
        10
    ),
    (
        'USB-C Hub',
        'ELEC-003',
        1,
        1,
        750.00,
        1199.00,
        0,
        5
    ),
    (
        'A4 Notebook',
        'STAT-001',
        2,
        2,
        35.00,
        60.00,
        100,
        20
    ),
    (
        'Office Chair',
        'FURN-001',
        3,
        3,
        2500.00,
        3999.00,
        15,
        5
    ),
    (
        'Desk Lamp',
        'ACC-001',
        4,
        2,
        450.00,
        799.00,
        4,
        5
    );
