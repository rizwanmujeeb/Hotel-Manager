const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'sa0101',
  server: process.env.DB_HOST || '192.168.1.250',
  database: process.env.DB_NAME || 'booklog',
  port: parseInt(process.env.PORT || '1433', 10),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  }
};

async function testQuery() {
  try {
    console.log('Connecting to SQL Server at:', dbConfig.server, 'DB:', dbConfig.database);
    const pool = await sql.connect(dbConfig);
    console.log('Connected successfully!');

    // Check tables in database
    const tablesResult = await pool.request().query(`
      SELECT name FROM sys.tables ORDER BY name
    `);
    console.log('All Tables in database:', tablesResult.recordset);

    // Check if Agent_Master exists (case-insensitive check)
    const tableCheck = await pool.request().query(`
      SELECT * FROM sys.tables WHERE LOWER(name) = 'agent_master'
    `);
    
    if (tableCheck.recordset.length > 0) {
      const realTableName = tableCheck.recordset[0].name;
      console.log(`Agent_Master table found as [${realTableName}]. Querying columns...`);
      
      const columnsCheck = await pool.request().query(`
        SELECT COLUMN_NAME, DATA_TYPE 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = '${realTableName}'
      `);
      console.log('Columns in table:', columnsCheck.recordset);

      const result = await pool.request().query(`SELECT DISTINCT [Agent] FROM [dbo].[${realTableName}] WHERE [Agent] IS NOT NULL`);
      console.log('Distinct Agents in Agent_Master:', result.recordset);
    } else {
      console.log('Agent_Master table DOES NOT EXIST inside database:', dbConfig.database);
    }
    
    await sql.close();
  } catch (err) {
    console.error('Error querying database:', err);
  }
}

testQuery();
