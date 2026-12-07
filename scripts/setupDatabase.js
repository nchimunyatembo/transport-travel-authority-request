const fs = require('fs/promises');
const path = require('path');
const db = require('../config/db');

async function setupDatabase() {
  const schemaPath = path.join(__dirname, '../models/schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');
  const statements = schema.split(';').map((statement) => statement.trim()).filter(Boolean);

  try {
    for (const statement of statements) {
      await db.query(statement);
    }

    const [archiveColumns] = await db.query(
      'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
      ['applications', 'archive_folder']
    );
    if (archiveColumns.length === 0) {
      await db.query('ALTER TABLE applications ADD COLUMN archive_folder VARCHAR(64) NULL AFTER status');
    }
    await db.query("UPDATE applications SET archive_folder = 'transport_requests' WHERE status = 'approved' AND type = 'transport'");
    await db.query("UPDATE applications SET archive_folder = 'authority_to_travel_approved' WHERE status = 'approved' AND type = 'duty travel'");

    console.log('Database schema is ready.');

  } finally {
    await db.end();
  }
}

setupDatabase().catch((error) => {
  console.error('Database schema setup failed:', error.message);
  process.exitCode = 1;
});
