import { DatabaseSync } from 'node:sqlite';
import { proto } from '../../WAProto/index.js';
import { initAuthCreds } from './auth-utils.js';
import { BufferJSON } from './generics.js';

export const useSqliteAuthState = async (dbPath = './session.db') => {
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_state (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  const getStmt = db.prepare('SELECT value FROM auth_state WHERE key = ?');
  const setStmt = db.prepare('INSERT OR REPLACE INTO auth_state (key, value) VALUES (?, ?)');
  const delStmt = db.prepare('DELETE FROM auth_state WHERE key = ?');

  const readData = (key) => {
    const row = getStmt.get(key);
    return row ? JSON.parse(row.value, BufferJSON.reviver) : null;
  };

  const writeData = (key, data) => {
    setStmt.run(key, JSON.stringify(data, BufferJSON.replacer));
  };

  const removeData = (key) => {
    delStmt.run(key);
  };

  const creds = readData('creds') || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          for (const id of ids) {
            let value = readData(`${type}-${id}`);
            if (type === 'app-state-sync-key' && value) {
              const KeyData = proto.Message?.AppStateSyncKeyData || proto.AppStateSyncKeyData;
              if (KeyData) value = KeyData.fromObject(value);
            }
            data[id] = value;
          }
          return data;
        },
        set: async (data) => {
          for (const [type, entries] of Object.entries(data)) {
            for (const [id, value] of Object.entries(entries)) {
              const key = `${type}-${id}`;
              if (value === null || value === undefined) removeData(key);
              else writeData(key, value);
            }
          }
        }
      }
    },
    saveCreds: () => writeData('creds', creds)
  };
};
