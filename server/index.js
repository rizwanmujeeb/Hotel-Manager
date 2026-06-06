const express = require('express');
const sql = require('mssql');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Since PORT in .env is 1433 (which is standard MS SQL Server database port),
// we run the Express API on port 3000 to avoid "Port already in use" conflict crashes!
const EXPRESS_PORT = process.env.API_PORT || 3010;
const dbPort = parseInt(process.env.PORT || '1433', 10);

// Enable CORS so the Expo app can connect to the server from any origin
app.use(cors());
app.use(express.json());

// Log incoming requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Configure MS SQL Server Connection parameters
const dbConfig = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'sa0101',
  server: process.env.DB_HOST || '192.168.1.250',
  database: process.env.DB_NAME || 'booklog',
  port: dbPort,
  options: {
    encrypt: false,               // Set to true for Azure SQL Cloud databases
    trustServerCertificate: true, // Necessary for local/self-signed cert setups
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool;

// Set up and initialize database connections and tables automatically in MS SQL
async function initializeDatabase() {
  const targetDatabase = dbConfig.database || 'booklog';
  const masterConfig = { ...dbConfig, database: 'master' };

  console.log(`Attempting to reach MS SQL Server at ${dbConfig.server}:${dbConfig.port}...`);

  try {
    // 1. First, connect to SQL Server "master" instance to verify/create database
    console.log('Connecting to master to verify target database registry...');
    const masterPool = await sql.connect(masterConfig);
    
    const checkDbQuery = `
      IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${targetDatabase}')
      BEGIN
        CREATE DATABASE [${targetDatabase}];
        PRINT 'Database created';
      END
    `;
    await masterPool.request().query(checkDbQuery);
    await sql.close(); // Close the master catalog connection
    console.log(`Database "${targetDatabase}" verified/created successfully.`);

    // 2. Open a dedicated connection pool to our target "booklog" database
    console.log(`Establishing dedicated connection pool to "${targetDatabase}"...`);
    pool = await sql.connect(dbConfig);
    console.log('Connected directly to MS SQL database pool.');

    // 3. Create bookings table automatically if it doesn't exist yet
    const createTableQuery = `
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'bookings')
      BEGIN
        CREATE TABLE bookings (
          id VARCHAR(50) PRIMARY KEY,
          guestName VARCHAR(100) NOT NULL,
          numGuests INT NOT NULL,
          primaryMobile VARCHAR(20) NOT NULL,
          secondaryMobile VARCHAR(20),
          roomNumber VARCHAR(10) NOT NULL,
          isPartialDay TINYINT NOT NULL DEFAULT 0,
          startDate VARCHAR(20),
          endDate VARCHAR(20),
          partialDate VARCHAR(20),
          checkInTime VARCHAR(10) NOT NULL,
          checkOutTime VARCHAR(10) NOT NULL,
          bookingMode VARCHAR(50) NOT NULL,
          roomType VARCHAR(50) NOT NULL,
          comments NVARCHAR(MAX),
          amountPaid DECIMAL(10, 2) NOT NULL,
          checkInLogged VARCHAR(50) NOT NULL
        );
        PRINT 'Bookings table created';
      END
    `;
    await pool.request().query(createTableQuery);

    // 4. Check if paymentTo column exists, if not, add it
    const alterTableQuery = `
      IF NOT EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID('bookings') AND name = 'paymentTo'
      )
      BEGIN
        ALTER TABLE bookings ADD paymentTo VARCHAR(100);
        PRINT 'paymentTo column added to bookings table';
      END
    `;
    await pool.request().query(alterTableQuery);

    // 5. Create expenses table automatically if it doesn't exist yet
    const createExpensesTableQuery = `
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'expenses')
      BEGIN
        CREATE TABLE expenses (
          id VARCHAR(50) PRIMARY KEY,
          expenseName VARCHAR(100) NOT NULL,
          expenseDate VARCHAR(20) NOT NULL,
          amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
          createdLogged VARCHAR(50) NOT NULL
        );
        PRINT 'Expenses table created';
      END
    `;
    await pool.request().query(createExpensesTableQuery);

    // 6. Check if amount column exists in expenses, if not, add it
    const alterExpensesTableQuery = `
      IF NOT EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID('expenses') AND name = 'amount'
      )
      BEGIN
        ALTER TABLE expenses ADD amount DECIMAL(10, 2) NOT NULL DEFAULT 0;
        PRINT 'amount column added to expenses table';
      END
    `;
    await pool.request().query(alterExpensesTableQuery);

    console.log('Bookings and expenses table structures verified/created/migrated successfully.');
    console.log('Database initialization complete. Ready to handle client operations!');

  } catch (error) {
    console.error('FATAL DATABASE INITIALIZATION ERROR:');
    console.error(error.message);
    console.log('\n------------------------------------------------------------');
    console.log('PLEASE CHECK:');
    console.log('1. Is your Microsoft SQL Server service running on your machine?');
    console.log(`2. Are your connection settings correct? (Server: ${dbConfig.server}, Database: ${targetDatabase}, User: ${dbConfig.user})`);
    console.log('3. Is TCP/IP enabled in your SQL Server Configuration Manager?');
    console.log('------------------------------------------------------------\n');
    process.exit(1);
  }
}

// --- API ENDPOINTS ---

// GET /api/bookings - Fetch all hotel bookings from MS SQL Server
app.get('/api/bookings', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT * FROM bookings ORDER BY checkInLogged DESC, id DESC');
    
    // Map TinyInt isPartialDay (0/1) back to JS boolean
    const formattedBookings = result.recordset.map(b => ({
      ...b,
      isPartialDay: !!b.isPartialDay,
      amountPaid: Number(b.amountPaid),
    }));

    res.json(formattedBookings);
  } catch (err) {
    console.error('Error fetching bookings from MS SQL:', err);
    res.status(500).json({ error: 'Database query failed to fetch bookings.' });
  }
});

// GET /api/booking-modes - Fetch distinct agents from dbo.Agent_Master as booking modes
app.get('/api/booking-modes', async (req, res) => {
  try {
    // We check if table Agent_Master exists in the database
    const tableCheck = await pool.request().query(`
      SELECT * FROM sys.tables WHERE name = 'Agent_Master'
    `);

    if (tableCheck.recordset.length === 0) {
      console.log('Agent_Master table does not exist inside SQL Server catalog yet. Returning default modes fallback.');
      return res.json([
        'Direct Walk-In',
        'OTA - Booking.com',
        'OTA - Expedia',
        'OTA - Airbnb',
        'Direct Website',
        'Phone Reservation',
        'Corporate Booking'
      ]);
    }

    const result = await pool.request().query("SELECT DISTINCT [Agent] FROM [dbo].[Agent_Master] WHERE [Agent] IS NOT NULL AND [Agent] <> '' ORDER BY [Agent]");
    const agents = result.recordset.map(r => r.Agent.trim());
    
    // If table is empty, return default modes fallback
    if (agents.length === 0) {
      return res.json([
        'Direct Walk-In',
        'OTA - Booking.com',
        'OTA - Expedia',
        'OTA - Airbnb',
        'Direct Website',
        'Phone Reservation',
        'Corporate Booking'
      ]);
    }

    console.log(`Successfully fetched ${agents.length} distinct booking modes from Agent_Master database table.`);
    res.json(agents);
  } catch (err) {
    console.warn('Error querying Agent_Master table inside SQL Server, using default modes fallback:', err.message);
    res.json([
      'Direct Walk-In',
      'OTA - Booking.com',
      'OTA - Expedia',
      'OTA - Airbnb',
      'Direct Website',
      'Phone Reservation',
      'Corporate Booking'
    ]);
  }
});

// GET /api/room-types - Fetch room types from Room_master
app.get('/api/room-types', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT [RoomType_Id] AS id, [Room_type] AS name, [Base_price] AS basePrice FROM [dbo].[Room_master] ORDER BY [Room_type]');
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching room types from SQL:', err);
    res.status(500).json({ error: 'Failed to fetch room types' });
  }
});

// GET /api/rooms-list - Fetch room list from ROOMS table
app.get('/api/rooms-list', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT [ID] AS id, [ROOM_TYPE_ID] AS roomTypeId, [ROOM_NO] AS roomNo, [ROOM_NAME] AS roomName FROM [dbo].[ROOMS] ORDER BY [ROOM_NO]');
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching rooms list from SQL:', err);
    res.status(500).json({ error: 'Failed to fetch rooms list' });
  }
});

// GET /api/accounts - Fetch account list from ACCOUNTS table where ACC_CLASS = 1
app.get('/api/accounts', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT [ACC_NAME] AS name FROM [dbo].[ACCOUNTS] WHERE [ACC_CLASS] = 1 ORDER BY [ACC_NAME]');
    const accounts = result.recordset.map(r => r.name.trim());
    res.json(accounts);
  } catch (err) {
    console.error('Error fetching accounts from SQL:', err);
    res.status(500).json({ error: 'Failed to fetch accounts list' });
  }
});


// POST /api/bookings - Save a new guest check-in booking to MS SQL Server
app.post('/api/bookings', async (req, res) => {
  const {
    id,
    guestName,
    numGuests,
    primaryMobile,
    secondaryMobile,
    roomNumber,
    isPartialDay,
    startDate,
    endDate,
    partialDate,
    checkInTime,
    checkOutTime,
    bookingMode,
    roomType,
    comments,
    amountPaid,
    checkInLogged,
    paymentTo,
  } = req.body;

  // Serverside Validations
  if (!guestName || !primaryMobile || !roomNumber || !bookingMode || !roomType || amountPaid === undefined) {
    return res.status(400).json({ error: 'Missing mandatory check-in payload fields.' });
  }

  try {
    const request = pool.request();
    
    // Parameterized input declarations to safeguard against SQL injections
    request.input('id', sql.VarChar(50), id);
    request.input('guestName', sql.VarChar(100), guestName);
    request.input('numGuests', sql.Int, numGuests);
    request.input('primaryMobile', sql.VarChar(20), primaryMobile);
    request.input('secondaryMobile', sql.VarChar(20), secondaryMobile || '');
    request.input('roomNumber', sql.VarChar(10), roomNumber);
    request.input('isPartialDay', sql.TinyInt, isPartialDay ? 1 : 0);
    request.input('startDate', sql.VarChar(20), startDate || '');
    request.input('endDate', sql.VarChar(20), endDate || '');
    request.input('partialDate', sql.VarChar(20), partialDate || '');
    request.input('checkInTime', sql.VarChar(10), checkInTime);
    request.input('checkOutTime', sql.VarChar(10), checkOutTime);
    request.input('bookingMode', sql.VarChar(50), bookingMode);
    request.input('roomType', sql.VarChar(50), roomType);
    request.input('comments', sql.NVarChar(sql.MAX), comments || '');
    request.input('amountPaid', sql.Decimal(10, 2), amountPaid);
    request.input('checkInLogged', sql.VarChar(50), checkInLogged);
    request.input('paymentTo', sql.VarChar(100), paymentTo || '');

    const insertQuery = `
      INSERT INTO bookings (
        id, guestName, numGuests, primaryMobile, secondaryMobile, roomNumber,
        isPartialDay, startDate, endDate, partialDate, checkInTime, checkOutTime,
        bookingMode, roomType, comments, amountPaid, checkInLogged, paymentTo
      ) VALUES (
        @id, @guestName, @numGuests, @primaryMobile, @secondaryMobile, @roomNumber,
        @isPartialDay, @startDate, @endDate, @partialDate, @checkInTime, @checkOutTime,
        @bookingMode, @roomType, @comments, @amountPaid, @checkInLogged, @paymentTo
      )
    `;

    await request.query(insertQuery);
    console.log(`Successfully saved booking ${id} for guest "${guestName}" in MS SQL.`);
    res.status(201).json({ message: 'Booking created successfully', bookingId: id });
  } catch (err) {
    console.error('Error inserting booking into MS SQL:', err);
    res.status(500).json({ error: 'Database failed to register the booking.' });
  }
});

// DELETE /api/bookings/:id - Delete / cancel a booking from the MS SQL registry
app.delete('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.request()
      .input('id', sql.VarChar(50), id)
      .query('DELETE FROM bookings WHERE id = @id');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Booking not found with matching id.' });
    }

    console.log(`Successfully cancelled booking ${id} from MS SQL.`);
    res.json({ message: 'Booking deleted successfully' });
  } catch (err) {
    console.error('Error deleting booking from MS SQL:', err);
    res.status(500).json({ error: 'Database failed to delete the booking.' });
  }
});

// GET /api/expense-accounts - Fetch expense account list from ACCOUNTS where ACC_CLASS = 4
app.get('/api/expense-accounts', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT [ACC_NAME] AS name FROM [dbo].[ACCOUNTS] WHERE [ACC_CLASS] = 4 ORDER BY [ACC_NAME]');
    const accounts = result.recordset.map(r => r.name.trim());
    res.json(accounts);
  } catch (err) {
    console.error('Error fetching expense accounts from SQL:', err);
    res.status(500).json({ error: 'Failed to fetch expense accounts list' });
  }
});

// GET /api/expenses - Fetch recorded expenses list
app.get('/api/expenses', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT * FROM expenses ORDER BY createdLogged DESC, id DESC');
    
    // Map Decimal amount back to JS number
    const formattedExpenses = result.recordset.map(e => ({
      ...e,
      amount: Number(e.amount || 0)
    }));
    
    res.json(formattedExpenses);
  } catch (err) {
    console.error('Error fetching expenses from SQL:', err);
    res.status(500).json({ error: 'Failed to fetch expenses list' });
  }
});

// POST /api/expenses - Save a new expense record to MS SQL Server
app.post('/api/expenses', async (req, res) => {
  const { id, expenseName, expenseDate, amount, createdLogged } = req.body;

  if (!expenseName || !expenseDate || amount === undefined) {
    return res.status(400).json({ error: 'Missing mandatory expense payload fields.' });
  }

  try {
    const request = pool.request();
    request.input('id', sql.VarChar(50), id);
    request.input('expenseName', sql.VarChar(100), expenseName);
    request.input('expenseDate', sql.VarChar(20), expenseDate);
    request.input('amount', sql.Decimal(10, 2), amount);
    request.input('createdLogged', sql.VarChar(50), createdLogged);

    const insertQuery = `
      INSERT INTO expenses (id, expenseName, expenseDate, amount, createdLogged)
      VALUES (@id, @expenseName, @expenseDate, @amount, @createdLogged)
    `;

    await request.query(insertQuery);
    console.log(`Successfully saved expense ${id} for "${expenseName}" on date ${expenseDate} in MS SQL.`);
    res.status(201).json({ message: 'Expense logged successfully', expenseId: id });
  } catch (err) {
    console.error('Error inserting expense into MS SQL:', err);
    res.status(500).json({ error: 'Database failed to register the expense.' });
  }
});

// DELETE /api/expenses/:id - Delete an expense record
app.delete('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.request()
      .input('id', sql.VarChar(50), id)
      .query('DELETE FROM expenses WHERE id = @id');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Expense not found with matching id.' });
    }

    console.log(`Successfully deleted expense ${id} from MS SQL.`);
    res.json({ message: 'Expense deleted successfully' });
  } catch (err) {
    console.error('Error deleting expense from MS SQL:', err);
    res.status(500).json({ error: 'Database failed to delete the expense.' });
  }
});

// Start API server on custom Port after connecting and initializing MS SQL Server
initializeDatabase().then(() => {
  app.listen(EXPRESS_PORT, () => {
    console.log(`=======================================================`);
    console.log(`  BIRIYOM'Z RESIDENCY BACKEND API IS ONLINE AND RUNNING`);
    console.log(`  Targeting MS SQL DB Server: ${dbConfig.server}`);
    console.log(`  Listening for client requests at: http://localhost:${EXPRESS_PORT}`);
    console.log(`=======================================================`);
  });
});
