import { db } from '../db';
import { Product } from '../../../shared/types';

function mapRow(row: any): Product {
  return {
    id: row.id,
    storeId: row.store_id,
    url: row.url,
    title: row.title,
    price: row.price,
    stock: row.stock,
    imageCount: row.image_count,
    activityStartTime: row.activity_start_time,
    activityEndTime: row.activity_end_time,
    detailModules: row.detail_modules ? JSON.parse(row.detail_modules) : [],
    createdAt: row.created_at,
  };
}

export const productRepository = {
  getAll(storeId?: string): Product[] {
    let sql = 'SELECT * FROM products';
    const params: any[] = [];
    
    if (storeId) {
      sql += ' WHERE store_id = ?';
      params.push(storeId);
    }
    sql += ' ORDER BY created_at DESC';
    
    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(mapRow);
  },

  getById(id: string): Product | null {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
    if (!row) return null;
    return mapRow(row);
  },

  getByStoreIds(storeIds: string[]): Product[] {
    if (storeIds.length === 0) return [];
    const placeholders = storeIds.map(() => '?').join(', ');
    const rows = db.prepare(`SELECT * FROM products WHERE store_id IN (${placeholders})`).all(...storeIds) as any[];
    return rows.map(mapRow);
  },

  create(product: Omit<Product, 'createdAt'>): Product {
    const id = product.id;
    db.prepare(`
      INSERT INTO products (id, store_id, url, title, price, stock, image_count, activity_start_time, activity_end_time, detail_modules)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      product.storeId,
      product.url,
      product.title,
      product.price,
      product.stock,
      product.imageCount,
      product.activityStartTime || null,
      product.activityEndTime || null,
      JSON.stringify(product.detailModules || [])
    );
    return this.getById(id)!;
  },

  bulkCreate(products: Omit<Product, 'createdAt'>[]): Product[] {
    const stmt = db.prepare(`
      INSERT INTO products (id, store_id, url, title, price, stock, image_count, activity_start_time, activity_end_time, detail_modules)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const tx = db.transaction((items: typeof products) => {
      for (const p of items) {
        stmt.run(
          p.id,
          p.storeId,
          p.url,
          p.title,
          p.price,
          p.stock,
          p.imageCount,
          p.activityStartTime || null,
          p.activityEndTime || null,
          JSON.stringify(p.detailModules || [])
        );
      }
    });
    
    tx(products);
    return products.map(p => this.getById(p.id)!);
  },

  update(id: string, data: Partial<Omit<Product, 'id' | 'createdAt'>>): Product | null {
    const fields = [];
    const values: any[] = [];
    
    const mappings: Record<string, string> = {
      storeId: 'store_id',
      activityStartTime: 'activity_start_time',
      activityEndTime: 'activity_end_time',
      imageCount: 'image_count',
      detailModules: 'detail_modules',
    };
    
    for (const [key, value] of Object.entries(data)) {
      const column = mappings[key] || key;
      if (key === 'detailModules') {
        fields.push(`${column} = ?`);
        values.push(JSON.stringify(value));
      } else {
        fields.push(`${column} = ?`);
        values.push(value);
      }
    }
    
    values.push(id);
    db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return result.changes > 0;
  },

  count(): number {
    const row = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
    return row.count;
  },
};
