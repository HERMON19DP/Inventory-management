const pool = require("../../src/config/db");

const suppliers = [
  { name: "Aarav Office Systems", email: "sales@aaravofficesystems.example", phone: "+91-98765-21001", address: "T. Nagar, Chennai, Tamil Nadu" },
  { name: "BluePeak Digital Supply", email: "orders@bluepeakdigital.example", phone: "+91-98765-21002", address: "Whitefield, Bengaluru, Karnataka" },
  { name: "CedarBridge Electronics", email: "contact@cedarbridgeelectronics.example", phone: "+91-98765-21003", address: "HITEC City, Hyderabad, Telangana" },
  { name: "DigiHarbor Distribution", email: "sales@digiharbor.example", phone: "+91-98765-21004", address: "Andheri East, Mumbai, Maharashtra" },
  { name: "Eastline Computer Trade", email: "orders@eastlinecomputer.example", phone: "+91-98765-21005", address: "Salt Lake, Kolkata, West Bengal" },
  { name: "Fernhill Office Devices", email: "hello@fernhilldevices.example", phone: "+91-98765-21006", address: "Anna Nagar, Chennai, Tamil Nadu" },
  { name: "Gridway Network Supplies", email: "sales@gridwaysupplies.example", phone: "+91-98765-21007", address: "Baner, Pune, Maharashtra" },
  { name: "HarborPoint Business Tech", email: "orders@harborpointtech.example", phone: "+91-98765-21008", address: "Sector 18, Noida, Uttar Pradesh" },
  { name: "IndigoCircuit Components", email: "contact@indigocircuit.example", phone: "+91-98765-21009", address: "Banjara Hills, Hyderabad, Telangana" },
  { name: "JuniperDesk Solutions", email: "sales@juniperdesk.example", phone: "+91-98765-21010", address: "Indiranagar, Bengaluru, Karnataka" },
  { name: "Kaveri Power and Data", email: "orders@kaveripowerdata.example", phone: "+91-98765-21011", address: "Gandhipuram, Coimbatore, Tamil Nadu" },
  { name: "Lakeview Print Technologies", email: "support@lakeviewprint.example", phone: "+91-98765-21012", address: "Viman Nagar, Pune, Maharashtra" },
  { name: "MetroLink Office Mart", email: "sales@metrolinkofficemart.example", phone: "+91-98765-21013", address: "Connaught Place, New Delhi" },
  { name: "Northstar Storage Works", email: "orders@northstarstorage.example", phone: "+91-98765-21014", address: "Civil Lines, Jaipur, Rajasthan" },
  { name: "OrchidByte Systems", email: "contact@orchidbyte.example", phone: "+91-98765-21015", address: "Thane West, Mumbai, Maharashtra" },
  { name: "Pioneer Peripherals House", email: "sales@pioneerperipherals.example", phone: "+91-98765-21016", address: "Alkapuri, Vadodara, Gujarat" },
  { name: "QuartzLine Electronics", email: "orders@quartzline.example", phone: "+91-98765-21017", address: "Vijay Nagar, Indore, Madhya Pradesh" },
  { name: "Riverstone IT Wholesale", email: "sales@riverstoneit.example", phone: "+91-98765-21018", address: "Madhapur, Hyderabad, Telangana" },
  { name: "SilverOak Office Supply", email: "contact@silveroakoffice.example", phone: "+91-98765-21019", address: "Gomti Nagar, Lucknow, Uttar Pradesh" },
  { name: "Trident Cable and Power", email: "orders@tridentcablepower.example", phone: "+91-98765-21020", address: "Peelamedu, Coimbatore, Tamil Nadu" },
  { name: "UrbanStack Computer Goods", email: "sales@urbanstackgoods.example", phone: "+91-98765-21021", address: "Kukatpally, Hyderabad, Telangana" },
  { name: "Vertex Office Automation", email: "service@vertexautomation.example", phone: "+91-98765-21022", address: "Boring Road, Patna, Bihar" },
  { name: "WestGate Imaging Supply", email: "orders@westgateimaging.example", phone: "+91-98765-21023", address: "Satellite, Ahmedabad, Gujarat" },
  { name: "YellowStone Network House", email: "sales@yellowstonenetwork.example", phone: "+91-98765-21024", address: "Koregaon Park, Pune, Maharashtra" },
  { name: "ZenithWorks Business Devices", email: "contact@zenithworksdevices.example", phone: "+91-98765-21025", address: "Sector 62, Noida, Uttar Pradesh" },
  { name: "MapleRoute Tech Distribution", email: "orders@mapleroutetech.example", phone: "+91-98765-21026", address: "Gachibowli, Hyderabad, Telangana" },
];

function normalizeName(name) {
  return name.trim().toLocaleLowerCase("en-IN");
}

async function seedSuppliers() {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [existingRows] = await connection.execute("SELECT name FROM suppliers");
    const knownNames = new Set(existingRows.map((row) => normalizeName(row.name)));
    let inserted = 0;
    let skipped = 0;

    for (const supplier of suppliers) {
      const normalizedName = normalizeName(supplier.name);
      if (knownNames.has(normalizedName)) {
        skipped += 1;
        continue;
      }
      await connection.execute(
        "INSERT INTO suppliers (name, email, phone, address) VALUES (?, ?, ?, ?)",
        [supplier.name, supplier.email, supplier.phone, supplier.address],
      );
      knownNames.add(normalizedName);
      inserted += 1;
    }

    const [[countRow]] = await connection.execute("SELECT COUNT(*) AS total FROM suppliers");
    await connection.commit();
    console.log(`Suppliers inserted: ${inserted}`);
    console.log(`Suppliers skipped (normalized name already existed): ${skipped}`);
    console.log(`Final supplier total: ${Number(countRow.total)}`);
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); }
      catch (rollbackError) { console.error("Supplier seed rollback failed:", rollbackError.message); }
    }
    throw error;
  } finally {
    connection?.release();
    await pool.end();
  }
}

seedSuppliers().catch((error) => {
  console.error(`Supplier seeding failed: ${error.message}`);
  process.exitCode = 1;
});
