import * as SQLite from 'expo-sqlite';

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
}

// 1. Initialize the database and create the table
export async function initDatabase(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);
}

// 2. CREATE: Insert a new expense
export async function addExpense(
  db: SQLite.SQLiteDatabase,
  title: string,
  amount: number,
  category: string
): Promise<number> {
  const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const result = await db.runAsync(
    'INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)',
    [title, amount, category, date]
  );
  return result.lastInsertRowId;
}

// 3. READ: Fetch expenses filtered by category and search query
export async function getFilteredExpenses(
  db: SQLite.SQLiteDatabase,
  categoryFilter: string,
  searchQuery: string
): Promise<Expense[]> {
  let query = 'SELECT * FROM expenses WHERE 1=1';
  const params: any[] = [];

  if (categoryFilter !== 'All') {
    query += ' AND category = ?';
    params.push(categoryFilter);
  }

  if (searchQuery.trim() !== '') {
    query += ' AND title LIKE ?';
    params.push(`%${searchQuery.trim()}%`);
  }

  query += ' ORDER BY id DESC';
  return await db.getAllAsync<Expense>(query, params);
}

// 4. READ AGGREGATE: Calculate total sum for active filter & search
export async function getFilteredTotal(
  db: SQLite.SQLiteDatabase,
  categoryFilter: string,
  searchQuery: string
): Promise<number> {
  let query = 'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE 1=1';
  const params: any[] = [];

  if (categoryFilter !== 'All') {
    query += ' AND category = ?';
    params.push(categoryFilter);
  }

  if (searchQuery.trim() !== '') {
    query += ' AND title LIKE ?';
    params.push(`%${searchQuery.trim()}%`);
  }

  const result = await db.getFirstAsync<{ total: number }>(query, params);
  return result ? result.total : 0;
}

// 5. UPDATE: Modify an existing expense
export async function updateExpense(
  db: SQLite.SQLiteDatabase,
  id: number,
  title: string,
  amount: number,
  category: string
): Promise<void> {
  await db.runAsync(
    'UPDATE expenses SET title = ?, amount = ?, category = ? WHERE id = ?',
    [title, amount, category, id]
  );
}

// 6. DELETE: Remove an expense by ID
export async function deleteExpense(
  db: SQLite.SQLiteDatabase,
  id: number
): Promise<void> {
  await db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
}