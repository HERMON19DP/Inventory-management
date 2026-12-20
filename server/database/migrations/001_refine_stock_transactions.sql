USE inventory_management;

-- 1. Change quantity_change from INT to BIGINT.
ALTER TABLE stock_transactions
MODIFY COLUMN quantity_change BIGINT NOT NULL;

-- 2. Enforce valid transaction directions.
ALTER TABLE stock_transactions
ADD CONSTRAINT chk_transaction_direction CHECK (
    (
        transaction_type = 'IN'
        AND quantity_change > 0
    )
    OR (
        transaction_type = 'OUT'
        AND quantity_change < 0
    )
    OR (
        transaction_type = 'ADJUSTMENT'
        AND quantity_change <> 0
    )
);

-- 3. Refine quantity consistency validation.
ALTER TABLE stock_transactions DROP CHECK chk_transaction_quantities;

ALTER TABLE stock_transactions
ADD CONSTRAINT chk_transaction_quantities CHECK (
    CAST(new_quantity AS DECIMAL(20, 0)) = CAST(previous_quantity AS DECIMAL(20, 0)) + CAST(quantity_change AS DECIMAL(20, 0))
);
