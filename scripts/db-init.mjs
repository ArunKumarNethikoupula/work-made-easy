// Creates all tables in the Microsoft Access database (homeservices.accdb):
// Users, Bookings, Orders, HostServices, HostingCharges.
// Requires Windows + Microsoft Access Database Engine (ACE OLEDB), matching Node bitness.
//
// Usage: npm run db:init   (reads ACCESS_DB_PATH from the environment)
//
// If node-adodb / the Access provider is unavailable, this prints guidance and exits 0
// so the JSON fallback store can still be used for local development.

import path from 'node:path';
import { existsSync } from 'node:fs';

async function main() {
  const dbPath = process.env.ACCESS_DB_PATH || './src/data/homeservices.accdb';
  const absolute = path.isAbsolute(dbPath) ? dbPath : path.join(process.cwd(), dbPath);

  if (process.platform !== 'win32') {
    console.log(
      '[db:init] Non-Windows platform detected. Microsoft Access (ACE OLEDB) is Windows-only.',
    );
    console.log('[db:init] The app will use the JSON fallback booking store.');
    return;
  }

  if (!existsSync(absolute)) {
    console.warn(`[db:init] Access database not found at: ${absolute}`);
    console.warn(
      '[db:init] Create an empty .accdb at that path (Microsoft Access > Blank database), then re-run.',
    );
    return;
  }

  let ADODB;
  try {
    ADODB = (await import('node-adodb')).default;
  } catch (err) {
    console.warn('[db:init] node-adodb could not be loaded:', err?.message ?? err);
    console.warn('[db:init] Install the Microsoft Access Database Engine and try again.');
    return;
  }

  const connection = ADODB.open(
    `Provider=Microsoft.ACE.OLEDB.12.0;Data Source=${absolute};`,
  );

  const tables = {
    Users: `
      CREATE TABLE Users (
        UserId AUTOINCREMENT PRIMARY KEY,
        Role TEXT(20),
        Name TEXT(200),
        Email TEXT(160),
        PasswordHash TEXT(255),
        Phone TEXT(40),
        AddressLine TEXT(255),
        City TEXT(120),
        PostalCode TEXT(20),
        CreatedAt DATETIME
      )`,
    Bookings: `
      CREATE TABLE Bookings (
        BookingId AUTOINCREMENT PRIMARY KEY,
        UserId LONG,
        ServiceId TEXT(120),
        HostServiceId LONG,
        ServiceName TEXT(200),
        ScheduledDate DATETIME,
        TimeSlot TEXT(20),
        AddressLine TEXT(255),
        City TEXT(120),
        PostalCode TEXT(20),
        ContactName TEXT(120),
        ContactPhone TEXT(40),
        ContactEmail TEXT(160),
        Notes MEMO,
        Status TEXT(20),
        CreatedAt DATETIME
      )`,
    Orders: `
      CREATE TABLE Orders (
        OrderId AUTOINCREMENT PRIMARY KEY,
        UserId LONG,
        BookingId LONG,
        HostId LONG,
        HostServiceId LONG,
        PaymentMethod TEXT(10),
        Currency TEXT(10),
        TotalAmount CURRENCY,
        AmountPaid CURRENCY,
        BalanceDue CURRENCY,
        PlatformFee CURRENCY,
        HostPayout CURRENCY,
        PaymentStatus TEXT(20),
        CardLast4 TEXT(8),
        CreatedAt DATETIME
      )`,
    HostServices: `
      CREATE TABLE HostServices (
        HostServiceId AUTOINCREMENT PRIMARY KEY,
        HostId LONG,
        ServiceId TEXT(120),
        Price CURRENCY,
        Active YESNO,
        CreatedAt DATETIME
      )`,
    HostingCharges: `
      CREATE TABLE HostingCharges (
        ChargeId AUTOINCREMENT PRIMARY KEY,
        HostId LONG,
        Amount CURRENCY,
        Currency TEXT(10),
        PeriodStart DATETIME,
        PeriodEnd DATETIME,
        Status TEXT(20),
        CreatedAt DATETIME
      )`,
  };

  for (const [name, sql] of Object.entries(tables)) {
    try {
      await connection.execute(sql);
      console.log(`[db:init] ${name} table created.`);
    } catch (err) {
      const message = err?.message ?? String(err);
      if (/already exists/i.test(message)) {
        console.log(`[db:init] ${name} table already exists — skipped.`);
      } else {
        console.error(`[db:init] Failed to create ${name}:`, message);
        process.exitCode = 1;
      }
    }
  }

  console.log('[db:init] Done.');
}

main().catch((err) => {
  console.error('[db:init] Unexpected error:', err);
  process.exitCode = 1;
});
