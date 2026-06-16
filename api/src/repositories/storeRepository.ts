import { db } from '../db';
import { Store } from '../../../shared/types';

export const storeRepository = {
  getAll(): Store[] {
    const rows = db.prepare('SELECT * FROM stores ORDER BY created_at DESC').all() as any[];
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      platform: row.platform,
      createdAt: row.created_at,
    }));
  },

  getById(id: string): Store | null {
    const row = db.prepare('SELECT * FROM stores WHERE id = ?').get(id) as any;
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      platform: row.platform,
      createdAt: row.created_at,
    };
  },

  create(store: Omit<Store, 'createdAt'>): Store {
    const id = store.id;
    db.prepare('INSERT INTO stores (id, name, platform) VALUES (?, ?, ?)').run(
      id,
      store.name,
      store.platform
    );
    return this.getById(id)!;
  },

  update(id: string, data: Partial<Omit<Store, 'id' | 'createdAt'>>): Store | null {
    const fields = [];
    const values: any[] = [];
    
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.platform !== undefined) {
      fields.push('platform = ?');
      values.push(data.platform);
    }
    
    values.push(id);
    db.prepare(`UPDATE stores SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM stores WHERE id = ?').run(id);
    return result.changes > 0;
  },
};
