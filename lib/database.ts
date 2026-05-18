import * as SQLite from 'expo-sqlite';
import { Document, DocumentInput } from '../types/document';

let db: SQLite.SQLiteDatabase | null = null;

export const initDB = async () => {
  try {
    db = await SQLite.openDatabaseAsync('documents.db');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        full_name TEXT,
        doc_number TEXT,
        issue_date TEXT,
        expiry_date TEXT,
        notes TEXT,
        image_path TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const insertDocument = async (doc: DocumentInput): Promise<number | null> => {
  if (!db) await initDB();
  try {
    const result = await db!.runAsync(
      `INSERT INTO documents (type, full_name, doc_number, issue_date, expiry_date, notes, image_path, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        doc.type,
        doc.full_name,
        doc.doc_number,
        doc.issue_date,
        doc.expiry_date,
        doc.notes,
        doc.image_path,
        new Date().toISOString(),
        new Date().toISOString(),
      ]
    );
    return Number(result.lastInsertRowid);
  } catch (error: any) {
    console.error('Error inserting document:', error?.message ?? error);
    return null;
  }
};

export const getAllDocuments = async (): Promise<Document[]> => {
  if (!db) await initDB();
  try {
    const allRows = await db!.getAllAsync<Document>(`
      SELECT * FROM documents ORDER BY created_at DESC
    `);
    return allRows || [];
  } catch (error) {
    console.error('Error fetching documents:', error);
    return [];
  }
};

export const getDocumentById = async (id: number): Promise<Document | null> => {
  if (!db) await initDB();
  try {
    const result = await db!.getFirstAsync<Document>(
      `SELECT * FROM documents WHERE id = ?`,
      [id]
    );
    return result || null;
  } catch (error) {
    console.error('Error fetching document:', error);
    return null;
  }
};

export const updateDocument = async (id: number, doc: Partial<DocumentInput>): Promise<boolean> => {
  if (!db) await initDB();
  try {
    const updates: string[] = [];
    const values: any[] = [];

    if (doc.type) {
      updates.push('type = ?');
      values.push(doc.type);
    }
    if (doc.full_name) {
      updates.push('full_name = ?');
      values.push(doc.full_name);
    }
    if (doc.doc_number) {
      updates.push('doc_number = ?');
      values.push(doc.doc_number);
    }
    if (doc.issue_date) {
      updates.push('issue_date = ?');
      values.push(doc.issue_date);
    }
    if (doc.expiry_date) {
      updates.push('expiry_date = ?');
      values.push(doc.expiry_date);
    }
    if (doc.notes) {
      updates.push('notes = ?');
      values.push(doc.notes);
    }

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    const query = `UPDATE documents SET ${updates.join(', ')} WHERE id = ?`;
    await db!.runAsync(query, values);
    return true;
  } catch (error) {
    console.error('Error updating document:', error);
    return false;
  }
};

export const deleteDocument = async (id: number): Promise<boolean> => {
  if (!db) await initDB();
  try {
    await db!.runAsync(`DELETE FROM documents WHERE id = ?`, [id]);
    return true;
  } catch (error) {
    console.error('Error deleting document:', error);
    return false;
  }
};

export const getDocumentsByType = async (type: string): Promise<Document[]> => {
  if (!db) await initDB();
  try {
    const allRows = await db!.getAllAsync<Document>(
      `SELECT * FROM documents WHERE type = ? ORDER BY created_at DESC`,
      [type]
    );
    return allRows || [];
  } catch (error) {
    console.error('Error fetching documents by type:', error);
    return [];
  }
};
