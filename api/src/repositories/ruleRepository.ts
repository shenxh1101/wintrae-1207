import { db } from '../db';
import { Rule } from '../../../shared/types';

function mapRow(row: any, storeIds: string[]): Rule {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    enabled: !!row.enabled,
    params: row.params ? JSON.parse(row.params) : {},
    storeIds,
    createdAt: row.created_at,
  };
}

export const ruleRepository = {
  getAll(): Rule[] {
    const rows = db.prepare('SELECT * FROM rules ORDER BY category, created_at DESC').all() as any[];
    return rows.map(row => {
      const storeRows = db.prepare('SELECT store_id FROM rule_stores WHERE rule_id = ?').all(row.id) as { store_id: string }[];
      const storeIds = storeRows.map(s => s.store_id);
      return mapRow(row, storeIds);
    });
  },

  getById(id: string): Rule | null {
    const row = db.prepare('SELECT * FROM rules WHERE id = ?').get(id) as any;
    if (!row) return null;
    const storeRows = db.prepare('SELECT store_id FROM rule_stores WHERE rule_id = ?').all(id) as { store_id: string }[];
    const storeIds = storeRows.map(s => s.store_id);
    return mapRow(row, storeIds);
  },

  getByIds(ids: string[]): Rule[] {
    if (ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(', ');
    const rows = db.prepare(`SELECT * FROM rules WHERE id IN (${placeholders})`).all(...ids) as any[];
    return rows.map(row => {
      const storeRows = db.prepare('SELECT store_id FROM rule_stores WHERE rule_id = ?').all(row.id) as { store_id: string }[];
      const storeIds = storeRows.map(s => s.store_id);
      return mapRow(row, storeIds);
    });
  },

  create(rule: Omit<Rule, 'createdAt'>): Rule {
    const id = rule.id;
    
    db.prepare(`
      INSERT INTO rules (id, name, category, description, enabled, params)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      id,
      rule.name,
      rule.category,
      rule.description,
      rule.enabled ? 1 : 0,
      JSON.stringify(rule.params || {})
    );

    const insertStore = db.prepare('INSERT INTO rule_stores (rule_id, store_id) VALUES (?, ?)');
    rule.storeIds.forEach(storeId => insertStore.run(id, storeId));

    return this.getById(id)!;
  },

  update(id: string, data: Partial<Omit<Rule, 'id' | 'createdAt'>>): Rule | null {
    const fields = [];
    const values: any[] = [];
    
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.category !== undefined) {
      fields.push('category = ?');
      values.push(data.category);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      values.push(data.description);
    }
    if (data.enabled !== undefined) {
      fields.push('enabled = ?');
      values.push(data.enabled ? 1 : 0);
    }
    if (data.params !== undefined) {
      fields.push('params = ?');
      values.push(JSON.stringify(data.params));
    }
    
    if (fields.length > 0) {
      values.push(id);
      db.prepare(`UPDATE rules SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    }

    if (data.storeIds !== undefined) {
      db.prepare('DELETE FROM rule_stores WHERE rule_id = ?').run(id);
      const insertStore = db.prepare('INSERT INTO rule_stores (rule_id, store_id) VALUES (?, ?)');
      data.storeIds.forEach(storeId => insertStore.run(id, storeId));
    }

    return this.getById(id);
  },

  toggleEnabled(id: string): Rule | null {
    const rule = this.getById(id);
    if (!rule) return null;
    return this.update(id, { enabled: !rule.enabled });
  },

  delete(id: string): boolean {
    db.prepare('DELETE FROM rule_stores WHERE rule_id = ?').run(id);
    const result = db.prepare('DELETE FROM rules WHERE id = ?').run(id);
    return result.changes > 0;
  },
};
