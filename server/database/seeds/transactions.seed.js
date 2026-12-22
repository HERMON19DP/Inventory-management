const pool = require("../../src/config/db");

const EXPECTED_PRODUCTS = 243;
const EXPECTED_ZERO_STOCK_PRODUCTS = 24;
const MAX_QUANTITY = 4294967295;

const TARGET_COUNTS = {
  IN: 750,
  OUT: 600,
  ADJUSTMENT: 150,
  TOTAL: 1500,
};

const NOTE_BANK = {
  IN: [
    "Supplier delivery received.",
    "Warehouse replenishment received.",
    "Purchase order delivery checked in.",
    "Returned stock received.",
  ],
  OUT: [
    "Customer order fulfilled.",
    "Internal stock transfer dispatched.",
    "Branch replenishment issued.",
    "Service replacement unit released.",
  ],
  ADJUSTMENT: [
    "Physical inventory correction.",
    "Warehouse stock reconciliation.",
    "Cycle count correction recorded.",
    "Inventory discrepancy adjustment.",
  ],
};

function fail(message) {
  return new Error(message);
}

function addEvent(events, productId, userId, type, change, timestamp, key) {
  if (!Number.isInteger(change) || change === 0) {
    throw fail(`Invalid quantity change for ${key}.`);
  }

  if (type === "IN" && change <= 0) {
    throw fail(`IN transaction must have a positive quantity: ${key}.`);
  }

  if (type === "OUT" && change >= 0) {
    throw fail(`OUT transaction must have a negative quantity: ${key}.`);
  }

  events.push({
    productId,
    userId,
    type,
    change,
    timestamp,
    key,
  });
}

function getNote(type, index) {
  const notes = NOTE_BANK[type];
  return `${notes[index % notes.length]} [DEMO-SEED]`;
}

function buildEvents(products, users, now) {
  const events = [];

  // --------------------------------------------------
  // 1. Opening balances
  // --------------------------------------------------

  // Every product begins with a zero opening balance.
  // Products with stock receive an IN transaction equal
  // to their current quantity.
  //
  // Zero-stock products receive:
  // IN:  +1
  // OUT: -1
  //
  // This gives every product a valid transaction history
  // without changing its current quantity.

  const openingBase = now - 90 * 24 * 60 * 60 * 1000;

  products.forEach((product, index) => {
    const timestamp = new Date(openingBase + index * 1000);
    const userId = users[index % users.length].id;

    if (product.quantity > 0) {
      addEvent(
        events,
        product.id,
        userId,
        "IN",
        product.quantity,
        timestamp,
        `opening-${product.id}`,
      );
    } else {
      addEvent(
        events,
        product.id,
        userId,
        "IN",
        1,
        timestamp,
        `opening-in-${product.id}`,
      );

      addEvent(
        events,
        product.id,
        userId,
        "OUT",
        -1,
        new Date(timestamp.getTime() + 500),
        `opening-out-${product.id}`,
      );
    }
  });

  // --------------------------------------------------
  // 2. Balanced IN and OUT movements
  // --------------------------------------------------

  // 507 IN and 507 OUT transactions.
  // Every IN movement is followed by an equal OUT
  // movement for the same product.

  let movementTime = now - 60 * 24 * 60 * 60 * 1000;
  let sequence = 0;

  for (let i = 0; i < 507; i += 1) {
    const product = products[i % products.length];
    const amount = 1 + (i % 8);

    addEvent(
      events,
      product.id,
      users[i % users.length].id,
      "IN",
      amount,
      new Date(movementTime),
      `movement-in-${sequence}`,
    );

    movementTime += 1000;

    addEvent(
      events,
      product.id,
      users[(i + 1) % users.length].id,
      "OUT",
      -amount,
      new Date(movementTime),
      `movement-out-${sequence}`,
    );

    movementTime += 1000;
    sequence += 1;
  }

  // --------------------------------------------------
  // 3. Positive adjustments balanced by OUT movements
  // --------------------------------------------------

  // 69 positive ADJUSTMENT transactions and
  // 69 corresponding OUT transactions.

  for (let i = 0; i < 69; i += 1) {
    const product = products[(i + 69) % products.length];
    const amount = 1 + (i % 5);

    addEvent(
      events,
      product.id,
      users[i % users.length].id,
      "ADJUSTMENT",
      amount,
      new Date(movementTime),
      `adjustment-up-${i}`,
    );

    movementTime += 1000;

    addEvent(
      events,
      product.id,
      users[(i + 1) % users.length].id,
      "OUT",
      -amount,
      new Date(movementTime),
      `adjustment-out-${i}`,
    );

    movementTime += 1000;
  }

  // --------------------------------------------------
  // 4. Balanced positive and negative adjustments
  // --------------------------------------------------

  // 39 products receive +1 and -1 adjustments.
  // One additional product receives +2, -1 and -1.
  //
  // Total: 40 positive and 41 negative adjustments.
  // Net quantity change: zero.

  const adjustmentProducts = products.filter((product) => product.quantity > 0);

  if (adjustmentProducts.length < 40) {
    throw fail(
      "At least 40 products with positive stock are required for adjustment seeding.",
    );
  }

  for (let i = 0; i < 39; i += 1) {
    const product = adjustmentProducts[i];

    addEvent(
      events,
      product.id,
      users[i % users.length].id,
      "ADJUSTMENT",
      1,
      new Date(movementTime),
      `correction-up-${i}`,
    );

    movementTime += 1000;

    addEvent(
      events,
      product.id,
      users[(i + 1) % users.length].id,
      "ADJUSTMENT",
      -1,
      new Date(movementTime),
      `correction-down-${i}`,
    );

    movementTime += 1000;
  }

  const finalProduct = adjustmentProducts[39];

  addEvent(
    events,
    finalProduct.id,
    users[0].id,
    "ADJUSTMENT",
    2,
    new Date(movementTime),
    "correction-final-up",
  );

  movementTime += 1000;

  addEvent(
    events,
    finalProduct.id,
    users[1 % users.length].id,
    "ADJUSTMENT",
    -1,
    new Date(movementTime),
    "correction-final-down-1",
  );

  movementTime += 1000;

  addEvent(
    events,
    finalProduct.id,
    users[2 % users.length].id,
    "ADJUSTMENT",
    -1,
    new Date(movementTime),
    "correction-final-down-2",
  );

  return events;
}

function validateHistory(products, transactions) {
  const histories = new Map(products.map((product) => [product.id, []]));

  for (const transaction of transactions) {
    const history = histories.get(Number(transaction.product_id));

    if (!history) {
      throw fail(
        `Transaction ${transaction.id} references an unknown product.`,
      );
    }

    history.push(transaction);
  }

  for (const product of products) {
    const history = histories.get(product.id);

    if (history.length === 0) {
      throw fail(`Product ${product.id} has no transaction history.`);
    }

    let expectedPrevious = 0;

    for (const transaction of history) {
      const previous = Number(transaction.previous_quantity);
      const change = Number(transaction.quantity_change);
      const next = Number(transaction.new_quantity);

      if (previous !== expectedPrevious) {
        throw fail(
          `Broken transaction chain for product ${product.id}, transaction ${transaction.id}.`,
        );
      }

      if (change === 0 || previous + change !== next) {
        throw fail(
          `Invalid quantity transition in transaction ${transaction.id}.`,
        );
      }

      if (next < 0 || next > MAX_QUANTITY) {
        throw fail(`Invalid stock quantity in transaction ${transaction.id}.`);
      }

      if (transaction.transaction_type === "IN" && change <= 0) {
        throw fail(`Invalid IN transaction ${transaction.id}.`);
      }

      if (transaction.transaction_type === "OUT" && change >= 0) {
        throw fail(`Invalid OUT transaction ${transaction.id}.`);
      }

      if (transaction.transaction_type === "ADJUSTMENT" && change === 0) {
        throw fail(`Invalid ADJUSTMENT transaction ${transaction.id}.`);
      }

      expectedPrevious = next;
    }

    if (expectedPrevious !== product.quantity) {
      throw fail(
        `Product ${product.id}: final transaction quantity ${expectedPrevious} does not match current stock ${product.quantity}.`,
      );
    }
  }

  return histories.size;
}

async function seedTransactions() {
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // --------------------------------------------------
    // 1. Load production products and users
    // --------------------------------------------------

    const [productRows] = await connection.execute(
      `SELECT id, quantity
       FROM products
       ORDER BY id`,
    );

    const [userRows] = await connection.execute(
      `SELECT id
       FROM users
       WHERE is_active = TRUE
       ORDER BY id`,
    );

    if (productRows.length !== EXPECTED_PRODUCTS) {
      throw fail(
        `Expected ${EXPECTED_PRODUCTS} products, found ${productRows.length}.`,
      );
    }

    if (userRows.length === 0) {
      throw fail("No active users available for transaction seeding.");
    }

    const products = productRows.map((row) => ({
      id: Number(row.id),
      quantity: Number(row.quantity),
    }));

    const users = userRows.map((row) => ({
      id: Number(row.id),
    }));

    const zeroStockProducts = products.filter(
      (product) => product.quantity === 0,
    ).length;

    if (zeroStockProducts !== EXPECTED_ZERO_STOCK_PRODUCTS) {
      throw fail(
        `Expected ${EXPECTED_ZERO_STOCK_PRODUCTS} zero-stock products, found ${zeroStockProducts}.`,
      );
    }

    // --------------------------------------------------
    // 2. Prevent duplicate or partial seeding
    // --------------------------------------------------

    const [[existing]] = await connection.execute(
      "SELECT COUNT(*) AS total FROM stock_transactions",
    );

    if (Number(existing.total) > 0) {
      throw fail(
        `Stock transactions already exist (${Number(existing.total)} records). Refusing to seed again.`,
      );
    }

    // --------------------------------------------------
    // 3. Generate and validate planned events
    // --------------------------------------------------

    const events = buildEvents(products, users, Date.now());

    const plannedCounts = {
      IN: events.filter((event) => event.type === "IN").length,
      OUT: events.filter((event) => event.type === "OUT").length,
      ADJUSTMENT: events.filter((event) => event.type === "ADJUSTMENT").length,
    };

    const plannedTotal = events.length;

    if (
      plannedCounts.IN !== TARGET_COUNTS.IN ||
      plannedCounts.OUT !== TARGET_COUNTS.OUT ||
      plannedCounts.ADJUSTMENT !== TARGET_COUNTS.ADJUSTMENT ||
      plannedTotal !== TARGET_COUNTS.TOTAL
    ) {
      throw fail(
        `Unexpected seed plan: IN ${plannedCounts.IN}, OUT ${plannedCounts.OUT}, ADJUSTMENT ${plannedCounts.ADJUSTMENT}, total ${plannedTotal}.`,
      );
    }

    // Events are already generated chronologically.
    // Track each product's balance from its opening zero.
    const balances = new Map(products.map((product) => [product.id, 0]));

    // --------------------------------------------------
    // 4. Insert transactions
    // --------------------------------------------------

    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];

      const previous = balances.get(event.productId);
      const next = previous + event.change;

      if (next < 0 || next > MAX_QUANTITY) {
        throw fail(
          `Transaction ${event.key} would create invalid stock for product ${event.productId}.`,
        );
      }

      await connection.execute(
        `INSERT INTO stock_transactions
          (
            product_id,
            user_id,
            transaction_type,
            quantity_change,
            previous_quantity,
            new_quantity,
            notes,
            created_at
          )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          event.productId,
          event.userId,
          event.type,
          event.change,
          previous,
          next,
          getNote(event.type, index),
          event.timestamp,
        ],
      );

      balances.set(event.productId, next);
    }

    // --------------------------------------------------
    // 5. Validate final balances
    // --------------------------------------------------

    for (const product of products) {
      const finalBalance = balances.get(product.id);

      if (finalBalance !== product.quantity) {
        throw fail(
          `Product ${product.id}: generated balance ${finalBalance}, expected ${product.quantity}.`,
        );
      }
    }

    // Read back the actual database records.
    const [finalTransactions] = await connection.execute(
      `SELECT
          id,
          product_id,
          user_id,
          transaction_type,
          quantity_change,
          previous_quantity,
          new_quantity,
          created_at
       FROM stock_transactions
       ORDER BY product_id, created_at, id`,
    );

    const historyCoverage = validateHistory(products, finalTransactions);

    const [[summary]] = await connection.execute(
      `SELECT
          COUNT(*) AS total,
          SUM(transaction_type = 'IN') AS in_count,
          SUM(transaction_type = 'OUT') AS out_count,
          SUM(transaction_type = 'ADJUSTMENT') AS adjustment_count,
          COUNT(DISTINCT product_id) AS products_with_history
       FROM stock_transactions`,
    );

    if (
      Number(summary.total) !== TARGET_COUNTS.TOTAL ||
      Number(summary.in_count) !== TARGET_COUNTS.IN ||
      Number(summary.out_count) !== TARGET_COUNTS.OUT ||
      Number(summary.adjustment_count) !== TARGET_COUNTS.ADJUSTMENT ||
      Number(summary.products_with_history) !== EXPECTED_PRODUCTS
    ) {
      throw fail("Final database transaction count validation failed.");
    }

    // --------------------------------------------------
    // 6. Commit
    // --------------------------------------------------

    await connection.commit();

    console.log("Stock transaction seeding completed successfully.");
    console.log("------------------------------------------");
    console.log(`Products processed: ${products.length}`);
    console.log(`Active users used: ${users.length}`);
    console.log(`Opening and movement transactions: ${events.length}`);
    console.log(`IN transactions: ${Number(summary.in_count)}`);
    console.log(`OUT transactions: ${Number(summary.out_count)}`);
    console.log(`ADJUSTMENT transactions: ${Number(summary.adjustment_count)}`);
    console.log(`Total transactions: ${Number(summary.total)}`);
    console.log(`Products with verified history: ${historyCoverage}`);
    console.log("All final product quantities match transaction history.");
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Transaction seed rollback failed:",
          rollbackError.message,
        );
      }
    }

    throw error;
  } finally {
    connection?.release();
    await pool.end();
  }
}

seedTransactions().catch((error) => {
  console.error(`Transaction seeding failed: ${error.message}`);
  process.exitCode = 1;
});
