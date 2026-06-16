import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../data/inspection.db');

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      platform TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      url TEXT NOT NULL,
      title TEXT,
      price DECIMAL(10, 2),
      stock INTEGER,
      image_count INTEGER DEFAULT 0,
      activity_start_time DATETIME,
      activity_end_time DATETIME,
      detail_modules TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (store_id) REFERENCES stores (id)
    );

    CREATE TABLE IF NOT EXISTS rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      enabled INTEGER DEFAULT 1,
      severity TEXT DEFAULT 'medium',
      params TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS rule_stores (
      rule_id TEXT,
      store_id TEXT,
      PRIMARY KEY (rule_id, store_id),
      FOREIGN KEY (rule_id) REFERENCES rules (id),
      FOREIGN KEY (store_id) REFERENCES stores (id)
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      schedule TEXT NOT NULL,
      enabled INTEGER DEFAULT 1,
      last_run_at DATETIME,
      next_run_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS task_stores (
      task_id TEXT,
      store_id TEXT,
      PRIMARY KEY (task_id, store_id),
      FOREIGN KEY (task_id) REFERENCES tasks (id),
      FOREIGN KEY (store_id) REFERENCES stores (id)
    );

    CREATE TABLE IF NOT EXISTS task_rules (
      task_id TEXT,
      rule_id TEXT,
      PRIMARY KEY (task_id, rule_id),
      FOREIGN KEY (task_id) REFERENCES tasks (id),
      FOREIGN KEY (rule_id) REFERENCES rules (id)
    );

    CREATE TABLE IF NOT EXISTS executions (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      status TEXT NOT NULL,
      start_time DATETIME NOT NULL,
      end_time DATETIME,
      total_products INTEGER DEFAULT 0,
      product_count INTEGER DEFAULT 0,
      exception_count INTEGER DEFAULT 0,
      store_ids TEXT,
      rule_ids TEXT,
      FOREIGN KEY (task_id) REFERENCES tasks (id)
    );

    CREATE TABLE IF NOT EXISTS exceptions (
      id TEXT PRIMARY KEY,
      execution_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      rule_id TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      product_title TEXT,
      product_url TEXT,
      store_id TEXT,
      severity TEXT NOT NULL,
      remark TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (execution_id) REFERENCES executions (id),
      FOREIGN KEY (product_id) REFERENCES products (id),
      FOREIGN KEY (rule_id) REFERENCES rules (id)
    );

    CREATE INDEX IF NOT EXISTS idx_exceptions_status ON exceptions(status);
    CREATE INDEX IF NOT EXISTS idx_exceptions_severity ON exceptions(severity);
    CREATE INDEX IF NOT EXISTS idx_executions_task_id ON executions(task_id);
    CREATE INDEX IF NOT EXISTS idx_products_store_id ON products(store_id);
  `);
}
