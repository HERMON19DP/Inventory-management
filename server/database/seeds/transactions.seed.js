const pool = require("../../src/config/db");

const MAX_QUANTITY = 4294967295;
const TARGET_MOVEMENTS = { in: 500, out: 574, adjustment: 148 };
const NOTE_BANK = {
  IN: ["Supplier delivery received.", "Returned stock received.", "Warehouse replenishment received.", "Purchase order delivery checked in."],
  OUT: ["Customer order fulfilled.", "Internal stock transfer dispatched.", "Branch replenishment issued.", "Service replacement unit released."],
  ADJUSTMENT: ["Physical inventory correction.", "Damaged item adjustment.", "Warehouse stock reconciliation.", "Cycle count correction recorded."],
};

function fail(message) {
  const error = new Error(message);
  return error;
}

function stableUser(users, index) {
  return users[index % users.length].id;
}

function taggedNote(type, key, index) {
  const notes = NOTE_BANK[type];
  return `${notes[index % notes.length]} [S4:${key}]`;
}

function makeEvent(events, productId, userId, type, quantityChange, timestamp, key) {
  if (!Number.isInteger(quantityChange) || quantityChange === 0) {
    throw fail(`Invalid quantity change for ${key}.`);
  }
  events.push({ productId, userId, type, quantityChange, timestamp, key });
}

function buildBalancedEvents(products, users, now, productsWithHistory) {
  const events = [];
  const eligible = products.filter((product) => !productsWithHistory.has(product.id));
  if (eligible.length === 0) return events;
  let cursor = 0;
  const nextProduct = () => eligible[cursor++ % eligible.length];
  let sequence = 0;
  let timestampOffset = 0;
  const nextTimestamp = () => new Date(now - 60 * 86400000 + timestampOffset++ * 1000);

  // 500 inbound movements paired with 500 outbound movements preserve each product's final quantity.
  for (let i = 0; i < TARGET_MOVEMENTS.in; i += 1) {
    const product = nextProduct();
    const amount = 1 + (i % 8);
    const date = nextTimestamp();
    const userId = stableUser(users, i);
    makeEvent(events, product.id, userId, "IN", amount, date, `move-${String(sequence++).padStart(4, "0")}-in`);
    makeEvent(events, product.id, stableUser(users, i + 1), "OUT", -amount, nextTimestamp(), `move-${String(sequence++).padStart(4, "0")}-out`);
  }

  // 74 further OUT movements are balanced by positive ADJUSTMENT records.
  for (let i = 0; i < 74; i += 1) {
    const product = nextProduct();
    const amount = 1 + (i % 5);
    const date = nextTimestamp();
    makeEvent(events, product.id, stableUser(users, i + 2), "ADJUSTMENT", amount, date, `balance-${String(sequence++).padStart(4, "0")}-adjust`);
    makeEvent(events, product.id, stableUser(users, i + 3), "OUT", -amount, nextTimestamp(), `balance-${String(sequence++).padStart(4, "0")}-out`);
  }

  // 74 adjustment movements are paired and sum to zero.
  for (let i = 0; i < 37; i += 1) {
    const product = nextProduct();
    const amount = 1 + (i % 4);
    const date = nextTimestamp();
    makeEvent(events, product.id, stableUser(users, i + 4), "ADJUSTMENT", amount, date, `correction-${String(sequence++).padStart(4, "0")}-up`);
    makeEvent(events, product.id, stableUser(users, i + 5), "ADJUSTMENT", -amount, nextTimestamp(), `correction-${String(sequence++).padStart(4, "0")}-down`);
  }
  return events;
}

function validateExistingHistory(product, history) {
  for (let index = 0; index < history.length; index += 1) {
    const transaction = history[index];
    const previous = Number(transaction.previous_quantity);
    const change = Number(transaction.quantity_change);
    const next = Number(transaction.new_quantity);
    if (change === 0 || previous + change !== next || next < 0 || next > MAX_QUANTITY) {
      throw fail(`Existing transaction ${transaction.id} for product ${product.id} is invalid.`);
    }
    if (transaction.transaction_type === "IN" && change <= 0) throw fail(`Existing IN transaction ${transaction.id} has a non-positive change.`);
    if (transaction.transaction_type === "OUT" && change >= 0) throw fail(`Existing OUT transaction ${transaction.id} has a non-negative change.`);
    if (index > 0 && Number(history[index - 1].new_quantity) !== previous) {
      throw fail(`Existing transaction chain for product ${product.id} is inconsistent.`);
    }
  }
  if (history.length && Number(history[history.length - 1].new_quantity) !== Number(product.quantity)) {
    throw fail(`Existing transaction history for product ${product.id} does not end at its current quantity.`);
  }
  if (!history.length) return;
  const first = history[0];
  const startsAtZero = Number(first.previous_quantity) === 0;
  const productOneLegacyOpening = product.id === 1
    && Number(first.previous_quantity) === 50
    && Number(first.new_quantity) === 70;
  const productFourLegacyOpening = product.id === 4
    && first.transaction_type === "ADJUSTMENT"
    && Number(first.previous_quantity) === 100
    && Number(first.quantity_change) === -75
    && Number(first.new_quantity) === 25;
  const productSixLegacyOpening = product.id === 6
    && first.transaction_type === "OUT"
    && Number(first.previous_quantity) === 4
    && Number(first.quantity_change) === -1
    && Number(first.new_quantity) === 3;
  if (!startsAtZero && !productOneLegacyOpening && !productFourLegacyOpening && !productSixLegacyOpening) {
    throw fail(`Existing transaction history for product ${product.id} has no valid chronological opening balance.`);
  }
  if (product.id === 7 && (first.transaction_type !== "ADJUSTMENT" || Number(first.previous_quantity) !== 0 || Number(first.new_quantity) !== 25)) {
    throw fail("Product 7's first transaction must remain its existing opening ADJUSTMENT (0 to 25).");
  }
}

async function seedTransactions() {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [[productRows], [users], [transactions]] = await Promise.all([
      connection.execute("SELECT id, quantity FROM products ORDER BY id"),
      connection.execute("SELECT id FROM users ORDER BY id"),
      connection.execute("SELECT id, product_id, transaction_type, quantity_change, previous_quantity, new_quantity, notes, created_at FROM stock_transactions ORDER BY product_id, created_at, id"),
    ]);
    if (productRows.length !== 250) throw fail(`Expected exactly 250 products; found ${productRows.length}.`);
    if (!users.length) throw fail("No users are available for transaction seeding.");
    const products = productRows.map((row) => ({ id: Number(row.id), quantity: Number(row.quantity) }));
    const histories = new Map(products.map((product) => [product.id, []]));
    for (const transaction of transactions) histories.get(Number(transaction.product_id))?.push(transaction);
    for (const product of products) validateExistingHistory(product, histories.get(product.id) || []);

    const byId = new Map(products.map((product) => [product.id, product]));
    const productsWithHistory = new Set(transactions.map((transaction) => Number(transaction.product_id)));
    const seededKeys = new Set(transactions.map((transaction) => {
      const match = transaction.notes?.match(/\[S4:([^\]]+)\]/);
      return match?.[1];
    }).filter(Boolean));
    const now = Date.now();
    const openingEvents = [];
    for (const product of products) {
      const history = histories.get(product.id) || [];
      if (product.id === 7) {
        if (!history.some((transaction) => transaction.transaction_type === "ADJUSTMENT" && Number(transaction.previous_quantity) === 0 && Number(transaction.new_quantity) === 25)) {
          throw fail("Product 7's expected opening ADJUSTMENT (0 to 25) was not found.");
        }
        continue;
      }
      const hasOpening = history.length > 0 && Number(history[0].previous_quantity) === 0;
      if (hasOpening) continue;
      if (product.id === 1 && (!history.length || Number(history[0].previous_quantity) !== 50 || Number(history[0].new_quantity) !== 70)) {
        throw fail("Product 1 history does not match the expected first transaction (50 to 70). Refusing to alter it.");
      }
      const timestamp = product.id === 1 || product.id === 4 || product.id === 6
        ? new Date(new Date(history[0].created_at).getTime() - 1000)
        : new Date(now - 90 * 86400000 + product.id * 1000);
      if (product.id === 1) {
        openingEvents.push({ productId: product.id, userId: users[(product.id - 1) % users.length].id, type: "IN", quantityChange: 50, timestamp, key: `opening-${product.id}` });
      } else if (product.id === 4) {
        openingEvents.push({ productId: product.id, userId: users[(product.id - 1) % users.length].id, type: "IN", quantityChange: 100, timestamp, key: `opening-${product.id}` });
      } else if (product.id === 6) {
        openingEvents.push({ productId: product.id, userId: users[(product.id - 1) % users.length].id, type: "IN", quantityChange: 4, timestamp, key: `opening-${product.id}` });
      } else if (product.quantity > 0) {
        openingEvents.push({ productId: product.id, userId: users[(product.id - 1) % users.length].id, type: "IN", quantityChange: product.quantity, timestamp, key: `opening-${product.id}` });
      } else {
        openingEvents.push({ productId: product.id, userId: users[(product.id - 1) % users.length].id, type: "IN", quantityChange: 1, timestamp, key: `opening-${product.id}-in` });
        openingEvents.push({ productId: product.id, userId: users[(product.id - 1) % users.length].id, type: "OUT", quantityChange: -1, timestamp: new Date(timestamp.getTime() + 500), key: `opening-${product.id}-out` });
      }
    }

    const movementEvents = buildBalancedEvents(products, users, now, productsWithHistory);
    const plannedEvents = [...openingEvents, ...movementEvents].sort((a, b) => a.timestamp - b.timestamp || a.productId - b.productId || a.key.localeCompare(b.key));
    const balances = new Map(products.map((product) => {
      const history = histories.get(product.id) || [];
      return [product.id, history.length ? Number(history[history.length - 1].new_quantity) : 0];
    }));
    let openingsInserted = 0;
    let historicalInserted = 0;
    let skipped = 0;

    for (const event of plannedEvents) {
      if (seededKeys.has(event.key)) { skipped += 1; continue; }
      const product = byId.get(event.productId);
      let previous = balances.get(event.productId);
      if (event.key.startsWith("opening-")) previous = 0;
      const next = previous + event.quantityChange;
      if (next < 0 || next > MAX_QUANTITY) throw fail(`Planned transaction ${event.key} would create invalid stock for product ${event.productId}.`);
      if (event.type === "IN" && event.quantityChange <= 0) throw fail(`Planned IN ${event.key} must be positive.`);
      if (event.type === "OUT" && event.quantityChange >= 0) throw fail(`Planned OUT ${event.key} must be negative.`);
      await connection.execute(
        `INSERT INTO stock_transactions
          (product_id, user_id, transaction_type, quantity_change, previous_quantity, new_quantity, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [event.productId, event.userId, event.type, event.quantityChange, previous, next, taggedNote(event.type, event.key, event.productId), event.timestamp],
      );
      if (!(event.key === "opening-1" && product.id === 1)) {
        balances.set(event.productId, next);
      }
      if (event.key.startsWith("opening-")) openingsInserted += 1;
      else historicalInserted += 1;
    }

    for (const product of products) {
      if (balances.get(product.id) !== product.quantity) {
        throw fail(`Planned history for product ${product.id} ends at ${balances.get(product.id)}, expected ${product.quantity}.`);
      }
    }
    const [[summary]] = await connection.execute(`SELECT COUNT(*) AS total,
      SUM(transaction_type = 'IN') AS in_count,
      SUM(transaction_type = 'OUT') AS out_count,
      SUM(transaction_type = 'ADJUSTMENT') AS adjustment_count
      FROM stock_transactions`);
    const [finalTransactions] = await connection.execute("SELECT id, product_id, transaction_type, quantity_change, previous_quantity, new_quantity, created_at FROM stock_transactions ORDER BY product_id, created_at, id");
    const [finalProducts] = await connection.execute("SELECT id, quantity FROM products ORDER BY id");
    if (finalProducts.length !== 250) throw fail(`Final validation expected exactly 250 products; found ${finalProducts.length}.`);
    const finalProductMap = new Map(finalProducts.map((row) => [Number(row.id), { id: Number(row.id), quantity: Number(row.quantity) }]));
    const finalHistories = new Map(finalProducts.map((product) => [Number(product.id), []]));
    for (const transaction of finalTransactions) finalHistories.get(Number(transaction.product_id))?.push(transaction);
    for (const product of finalProductMap.values()) {
      const history = finalHistories.get(product.id) || [];
      if (!history.length) throw fail(`Product ${product.id} has no transaction history after seeding.`);
      validateExistingHistory(product, history);
    }
    const [[coverage]] = await connection.execute(`SELECT COUNT(DISTINCT latest.product_id) AS with_history,
      SUM(latest.new_quantity = p.quantity) AS quantity_matches
      FROM products p
      JOIN (SELECT product_id, SUBSTRING_INDEX(GROUP_CONCAT(new_quantity ORDER BY created_at DESC, id DESC), ',', 1) AS new_quantity
            FROM stock_transactions GROUP BY product_id) latest ON latest.product_id = p.id`);
    if (Number(coverage.with_history) !== 250 || Number(coverage.quantity_matches) !== 250) {
      throw fail(`Final coverage validation failed: ${Number(coverage.with_history)} products have history and ${Number(coverage.quantity_matches)} latest quantities match current stock; expected 250 of each.`);
    }
    const finalCounts = {
      in: Number(summary.in_count),
      out: Number(summary.out_count),
      adjustment: Number(summary.adjustment_count),
      total: Number(summary.total),
    };
    if (finalTransactions.length !== 1500) throw fail(`Final validation expected 1,500 transactions; found ${finalTransactions.length}.`);
    if (finalCounts.in !== 750 || finalCounts.out !== 600 || finalCounts.adjustment !== 150 || finalCounts.total !== 1500) {
      throw fail(`Final transaction counts do not match the required distribution: IN ${finalCounts.in}, OUT ${finalCounts.out}, ADJUSTMENT ${finalCounts.adjustment}, total ${finalCounts.total}.`);
    }
    await connection.commit();

    console.log(`Existing transactions detected: ${transactions.length}`);
    if (openingsInserted === 0 && historicalInserted === 0) console.log("Database is already correctly seeded; no additional records were required.");
    console.log(`Opening transactions inserted: ${openingsInserted}`);
    console.log(`Historical transactions inserted: ${historicalInserted}`);
    console.log(`Transactions skipped due to idempotency: ${skipped}`);
    console.log(`Final transaction count: ${Number(summary.total)}`);
    console.log(`IN: ${Number(summary.in_count)}; OUT: ${Number(summary.out_count)}; ADJUSTMENT: ${Number(summary.adjustment_count)}`);
    console.log(`Products with transaction history: ${Number(coverage.with_history)}`);
    console.log(`Products whose latest transaction quantity matches current stock: ${Number(coverage.quantity_matches)}`);
    console.log(`Seed plan used ${products.length} products; ${productsWithHistory.size} had history before seeding.`);
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); }
      catch (rollbackError) { console.error("Transaction seed rollback failed:", rollbackError.message); }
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
