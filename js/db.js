// ============ IndexedDB 数据库封装 ============
// 所有数据都存在浏览器本地数据库里（不上传任何服务器）
// 重要规则：IndexedDB 事务内部不能 await，否则事务会被浏览器自动提交，
// 所以批量写入要在同一个事务里同步完成（见 dbPutAll）

const DB_NAME = 'travel-assistant-db';
const DB_VERSION = 1;

// 数据库里有哪些"表"（object store），以及各自建了哪些索引
const STORES = {
  trips:           { keyPath: 'id',  indexes: ['updatedAt'] },
  items:           { keyPath: 'id',  indexes: ['tripId'] },
  photos:          { keyPath: 'id',  indexes: ['parentId'] },
  memos:           { keyPath: 'id',  indexes: ['updatedAt'] },
  expenses:        { keyPath: 'id',  indexes: ['tripId'] },
  checklistItems:  { keyPath: 'id',  indexes: ['tripId'] },
  guideArticles:   { keyPath: 'id',  indexes: [] },
  weatherCache:    { keyPath: 'id',  indexes: [] },
  settings:        { keyPath: 'key', indexes: [] },
};

export const STORE_NAMES = Object.keys(STORES);

let dbPromise = null;

// 打开数据库（只打开一次，之后复用）
export function openDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      // 数据库首次创建（或版本升级）时建表建索引
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const [name, def] of Object.entries(STORES)) {
          let store;
          if (!db.objectStoreNames.contains(name)) {
            store = db.createObjectStore(name, { keyPath: def.keyPath });
          } else {
            store = req.transaction.objectStore(name);
          }
          for (const idx of def.indexes) {
            if (!store.indexNames.contains(idx)) {
              store.createIndex(idx, idx, { unique: false });
            }
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

// 打开一个事务，返回事务和表对象
async function tx(storeName, mode) {
  const db = await openDB();
  const t = db.transaction(storeName, mode);
  return { t, store: t.objectStore(storeName) };
}

// 查询单条记录
export async function dbGet(storeName, id) {
  const { store } = await tx(storeName, 'readonly');
  return new Promise((resolve, reject) => {
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// 查询整张表
export async function dbGetAll(storeName) {
  const { store } = await tx(storeName, 'readonly');
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

// 按索引查询（例如查出某个行程的所有行程项）
export async function dbGetAllByIndex(storeName, indexName, value) {
  const { store } = await tx(storeName, 'readonly');
  return new Promise((resolve, reject) => {
    const req = store.index(indexName).getAll(value);
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

// 保存一条记录（有相同 key 则更新，没有则新增）
export async function dbPut(storeName, record) {
  const { t, store } = await tx(storeName, 'readwrite');
  return new Promise((resolve, reject) => {
    store.put(record);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

// 批量保存：所有记录在同一个事务里同步写入（循环里不能出现 await！）
export async function dbPutAll(storeName, records) {
  const { t, store } = await tx(storeName, 'readwrite');
  return new Promise((resolve, reject) => {
    records.forEach(r => store.put(r));
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

// 删除一条记录
export async function dbDelete(storeName, id) {
  const { t, store } = await tx(storeName, 'readwrite');
  return new Promise((resolve, reject) => {
    store.delete(id);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

// 清空整张表
export async function dbClear(storeName) {
  const { t, store } = await tx(storeName, 'readwrite');
  return new Promise((resolve, reject) => {
    store.clear();
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

// 清空所有表（导入备份前使用）
export async function dbClearAll() {
  const db = await openDB();
  const t = db.transaction(STORE_NAMES, 'readwrite');
  return new Promise((resolve, reject) => {
    STORE_NAMES.forEach(n => t.objectStore(n).clear());
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}
