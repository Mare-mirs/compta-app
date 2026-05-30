// database.js - SQLite database operations for Snack (expo-sqlite)
import * as SQLite from 'expo-sqlite';

let db = null;

export const getDB = () => {
  if (!db) {
    db = SQLite.openDatabase('ledger.db');
  }
  return db;
};

export const initDB = () => {
  return new Promise((resolve, reject) => {
    const database = getDB();
    database.transaction(
      (tx) => {
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            numero TEXT,
            libelle TEXT,
            reference TEXT,
            type_op TEXT NOT NULL,
            montant REAL NOT NULL,
            caisse REAL DEFAULT 0.0,
            banque REAL DEFAULT 0.0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS meta (
            k TEXT PRIMARY KEY,
            v TEXT
          );
        `);
      },
      (error) => reject(error),
      () => resolve()
    );
  });
};

export const addEntry = (date_iso, numero, lib, ref, type_op, montant, caisse, banque) => {
  return new Promise((resolve, reject) => {
    getDB().transaction(
      (tx) => {
        tx.executeSql(
          'INSERT INTO entries(date, numero, libelle, reference, type_op, montant, caisse, banque) VALUES(?,?,?,?,?,?,?,?)',
          [date_iso, numero, lib, ref, type_op, montant, caisse, banque],
          (_, result) => resolve(result.insertId),
          (_, error) => reject(error)
        );
      }
    );
  });
};

export const deleteEntry = (id) => {
  return new Promise((resolve, reject) => {
    getDB().transaction(
      (tx) => {
        tx.executeSql('DELETE FROM entries WHERE id=?', [id], (_, r) => resolve(r), (_, e) => reject(e));
      }
    );
  });
};

export const updateEntry = (id, date_iso, numero, lib, ref, type_op, montant, caisse, banque) => {
  return new Promise((resolve, reject) => {
    getDB().transaction(
      (tx) => {
        tx.executeSql(
          'UPDATE entries SET date=?, numero=?, libelle=?, reference=?, type_op=?, montant=?, caisse=?, banque=? WHERE id=?',
          [date_iso, numero, lib, ref, type_op, montant, caisse, banque, id],
          (_, r) => resolve(r),
          (_, e) => reject(e)
        );
      }
    );
  });
};

export const updateMeta = (k, v) => {
  return new Promise((resolve, reject) => {
    getDB().transaction(
      (tx) => {
        tx.executeSql(
          'INSERT OR REPLACE INTO meta(k,v) VALUES(?,?)',
          [k, typeof v === 'number' ? v.toFixed(2) : String(v)],
          (_, r) => resolve(r),
          (_, e) => reject(e)
        );
      }
    );
  });
};

export const getMeta = (k, defaultVal = 0.0) => {
  return new Promise((resolve) => {
    getDB().transaction((tx) => {
      tx.executeSql(
        'SELECT v FROM meta WHERE k=?',
        [k],
        (_, { rows }) => {
          if (rows.length === 0) {
            resolve(defaultVal);
          } else {
            const v = rows.item(0).v;
            const n = parseFloat(v);
            resolve(isNaN(n) ? v : n);
          }
        },
        () => resolve(defaultVal)
      );
    });
  });
};

export const listRange = (dateFrom, dateTo, search = null) => {
  return new Promise((resolve, reject) => {
    let q = 'SELECT id, date, numero, libelle, reference, type_op, montant, caisse, banque FROM entries';
    const clauses = [];
    const params = [];

    if (dateFrom) { clauses.push("date(date) >= date(?)"); params.push(dateFrom); }
    if (dateTo) { clauses.push("date(date) <= date(?)"); params.push(dateTo); }
    if (search) {
      clauses.push("(libelle LIKE ? OR numero LIKE ? OR reference LIKE ?)");
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (clauses.length > 0) q += ' WHERE ' + clauses.join(' AND ');
    q += ' ORDER BY date, id';

    getDB().transaction((tx) => {
      tx.executeSql(q, params, (_, { rows }) => {
        const result = [];
        for (let i = 0; i < rows.length; i++) result.push(rows.item(i));
        resolve(result);
      }, (_, e) => reject(e));
    });
  });
};

export const listAll = () => {
  return new Promise((resolve, reject) => {
    getDB().transaction((tx) => {
      tx.executeSql(
        'SELECT id, date, numero, libelle, reference, type_op, montant, caisse, banque FROM entries ORDER BY date, id',
        [],
        (_, { rows }) => {
          const result = [];
          for (let i = 0; i < rows.length; i++) result.push(rows.item(i));
          resolve(result);
        },
        (_, e) => reject(e)
      );
    });
  });
};
