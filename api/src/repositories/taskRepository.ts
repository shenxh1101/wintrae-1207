import { db } from '../db';
import { Task } from '../../../shared/types';

function mapRow(row: any): Task {
  const storeRows = db.prepare('SELECT store_id FROM task_stores WHERE task_id = ?').all(row.id) as { store_id: string }[];
  const ruleRows = db.prepare('SELECT rule_id FROM task_rules WHERE task_id = ?').all(row.id) as { rule_id: string }[];
  
  return {
    id: row.id,
    name: row.name,
    storeIds: storeRows.map(s => s.store_id),
    ruleIds: ruleRows.map(r => r.rule_id),
    schedule: JSON.parse(row.schedule),
    enabled: !!row.enabled,
    lastRunAt: row.last_run_at,
    nextRunAt: row.next_run_at,
    createdAt: row.created_at,
  };
}

export const taskRepository = {
  getAll(): Task[] {
    const rows = db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all() as any[];
    return rows.map(mapRow);
  },

  getById(id: string): Task | null {
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as any;
    if (!row) return null;
    return mapRow(row);
  },

  getEnabledTasks(): Task[] {
    const rows = db.prepare('SELECT * FROM tasks WHERE enabled = 1').all() as any[];
    return rows.map(mapRow);
  },

  create(task: Omit<Task, 'createdAt'>): Task {
    const id = task.id;
    
    db.prepare(`
      INSERT INTO tasks (id, name, schedule, enabled, next_run_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      id,
      task.name,
      JSON.stringify(task.schedule),
      task.enabled ? 1 : 0,
      task.nextRunAt
    );

    const insertStore = db.prepare('INSERT INTO task_stores (task_id, store_id) VALUES (?, ?)');
    task.storeIds.forEach(storeId => insertStore.run(id, storeId));

    const insertRule = db.prepare('INSERT INTO task_rules (task_id, rule_id) VALUES (?, ?)');
    task.ruleIds.forEach(ruleId => insertRule.run(id, ruleId));

    return this.getById(id)!;
  },

  update(id: string, data: Partial<Omit<Task, 'id' | 'createdAt'>>): Task | null {
    const fields = [];
    const values: any[] = [];
    
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.schedule !== undefined) {
      fields.push('schedule = ?');
      values.push(JSON.stringify(data.schedule));
    }
    if (data.enabled !== undefined) {
      fields.push('enabled = ?');
      values.push(data.enabled ? 1 : 0);
    }
    if (data.lastRunAt !== undefined) {
      fields.push('last_run_at = ?');
      values.push(data.lastRunAt);
    }
    if (data.nextRunAt !== undefined) {
      fields.push('next_run_at = ?');
      values.push(data.nextRunAt);
    }
    
    if (fields.length > 0) {
      values.push(id);
      db.prepare(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    }

    if (data.storeIds !== undefined) {
      db.prepare('DELETE FROM task_stores WHERE task_id = ?').run(id);
      const insertStore = db.prepare('INSERT INTO task_stores (task_id, store_id) VALUES (?, ?)');
      data.storeIds.forEach(storeId => insertStore.run(id, storeId));
    }

    if (data.ruleIds !== undefined) {
      db.prepare('DELETE FROM task_rules WHERE task_id = ?').run(id);
      const insertRule = db.prepare('INSERT INTO task_rules (task_id, rule_id) VALUES (?, ?)');
      data.ruleIds.forEach(ruleId => insertRule.run(id, ruleId));
    }

    return this.getById(id);
  },

  toggleEnabled(id: string): Task | null {
    const task = this.getById(id);
    if (!task) return null;
    return this.update(id, { enabled: !task.enabled });
  },

  delete(id: string): boolean {
    db.prepare('DELETE FROM task_stores WHERE task_id = ?').run(id);
    db.prepare('DELETE FROM task_rules WHERE task_id = ?').run(id);
    const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return result.changes > 0;
  },
};
