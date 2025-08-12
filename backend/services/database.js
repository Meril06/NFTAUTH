const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'db', 'credify.db');

let db = null;

// Initialize database
function initDB() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        reject(err);
      } else {
        console.log('Connected to SQLite database');
        createTables()
          .then(resolve)
          .catch(reject);
      }
    });
  });
}

// Create database tables
function createTables() {
  return new Promise((resolve, reject) => {
    const createTablesSQL = `
      -- Admins table
      CREATE TABLE IF NOT EXISTS admins (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT DEFAULT 'admin',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Universities table
      CREATE TABLE IF NOT EXISTS universities (
        id TEXT PRIMARY KEY,
        domain TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        contact_email TEXT NOT NULL,
        description TEXT,
        issuer_address TEXT,
        is_authorized BOOLEAN DEFAULT FALSE,
        api_key TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        authorized_at DATETIME,
        authorized_by TEXT,
        FOREIGN KEY (authorized_by) REFERENCES admins (id)
      );

      -- Certificates table
      CREATE TABLE IF NOT EXISTS certificates (
        id TEXT PRIMARY KEY,
        token_id TEXT UNIQUE NOT NULL,
        certificate_hash TEXT UNIQUE NOT NULL,
        ipfs_uri TEXT NOT NULL,
        issuer_address TEXT NOT NULL,
        recipient_address TEXT NOT NULL,
        student_name TEXT NOT NULL,
        student_email_hash TEXT,
        degree TEXT NOT NULL,
        university_name TEXT NOT NULL,
        graduation_date DATE NOT NULL,
        student_id TEXT,
        transaction_hash TEXT,
        block_number TEXT,
        issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT,
        FOREIGN KEY (issuer_address) REFERENCES universities (issuer_address)
      );

      -- IPFS files table
      CREATE TABLE IF NOT EXISTS ipfs_files (
        id TEXT PRIMARY KEY,
        ipfs_hash TEXT UNIQUE NOT NULL,
        original_name TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        mime_type TEXT NOT NULL,
        uploaded_by TEXT,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        pinned BOOLEAN DEFAULT FALSE,
        pinned_at DATETIME
      );

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_certificates_hash ON certificates (certificate_hash);
      CREATE INDEX IF NOT EXISTS idx_certificates_issuer ON certificates (issuer_address);
      CREATE INDEX IF NOT EXISTS idx_certificates_recipient ON certificates (recipient_address);
      CREATE INDEX IF NOT EXISTS idx_universities_domain ON universities (domain);
      CREATE INDEX IF NOT EXISTS idx_universities_authorized ON universities (is_authorized);
    `;

    db.exec(createTablesSQL, (err) => {
      if (err) {
        console.error('Error creating tables:', err);
        reject(err);
      } else {
        console.log('Database tables created successfully');
        resolve();
      }
    });
  });
}

// Get database instance
function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call initDB() first.');
  }
  return db;
}

// Close database connection
function closeDB() {
  return new Promise((resolve) => {
    if (db) {
      db.close((err) => {
        if (err) {
          console.error('Error closing database:', err);
        } else {
          console.log('Database connection closed');
        }
        resolve();
      });
    } else {
      resolve();
    }
  });
}

// Database helper functions
const dbHelpers = {
  // Run a query that doesn't return data (INSERT, UPDATE, DELETE)
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  },

  // Get a single row
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Get all rows
  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
};

module.exports = {
  initDB,
  getDB,
  closeDB,
  ...dbHelpers
};