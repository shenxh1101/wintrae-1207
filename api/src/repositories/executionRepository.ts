import { db } from '../db';
import { Execution, Exception } from '../../../shared/types';

function mapExceptionRow(row: any): Exception {
  return {
    id: row.id,
    executionId: row.execution_id,
    productId: row.product_id,
    ruleId: row.rule_id,
    category: row.category || row.rule_category || 'title',
    message: row.message || row.exception_type || '',
    productTitle: row.product_title || '',
    productUrl: row.product_url || '',
    storeId: row.store_id || '',
    severity: row.severity,
    remark: row.remark,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapExecutionRow(row: any): Execution {
  return {
    id: row.id,
    taskId: row.task_id,
    status: row.status,
    startTime: row.start_time,
    endTime: row.end_time,
    totalProducts: row.total_products || 0,
    productCount: row.product_count || row.total_products || 0,
    exceptionCount: row.exception_count || 0,
    storeIds: row.store_ids ? JSON.parse(row.store_ids) : [],
    ruleIds: row.rule_ids ? JSON.parse(row.rule_ids) : [],
    taskName: row.task_name,
  };
}

export const executionRepository = {
  getAll(taskId?: string): Execution[] {
    let sql = `
      SELECT e.*, t.name as task_name 
      FROM executions e 
      LEFT JOIN tasks t ON e.task_id = t.id
    `;
    const params: any[] = [];
    
    if (taskId) {
      sql += ' WHERE e.task_id = ?';
      params.push(taskId);
    }
    sql += ' ORDER BY e.start_time DESC';
    
    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(mapExecutionRow);
  },

  getById(id: string): Execution | null {
    const row = db.prepare(`
      SELECT e.*, t.name as task_name 
      FROM executions e 
      LEFT JOIN tasks t ON e.task_id = t.id
      WHERE e.id = ?
    `).get(id) as any;
    if (!row) return null;
    return mapExecutionRow(row);
  },

  getResults(executionId: string): Exception[] {
    const rows = db.prepare(`
      SELECT ex.*, p.title as product_title, p.url as product_url, 
             s.name as store_name, r.name as rule_name, r.category as rule_category
      FROM exceptions ex
      LEFT JOIN products p ON ex.product_id = p.id
      LEFT JOIN stores s ON p.store_id = s.id
      LEFT JOIN rules r ON ex.rule_id = r.id
      WHERE ex.execution_id = ?
      ORDER BY ex.severity DESC, ex.created_at DESC
    `).all(executionId) as any[];

    return rows.map(row => ({
      ...mapExceptionRow(row),
      product: row.product_title ? {
        id: row.product_id,
        storeId: '',
        url: row.product_url,
        title: row.product_title,
        price: 0,
        stock: 0,
        imageCount: 0,
        detailModules: [],
        createdAt: '',
      } : undefined,
      rule: row.rule_name ? {
        id: row.rule_id,
        name: row.rule_name,
        category: row.rule_category,
        description: '',
        enabled: true,
        severity: 'medium' as const,
        params: {},
        storeIds: [],
        createdAt: '',
      } : undefined,
      store: row.store_name ? {
        id: '',
        name: row.store_name,
        platform: 'other' as const,
        createdAt: '',
      } : undefined,
    }));
  },

  create(execution: Omit<Execution, 'taskName'>): Execution {
    const id = execution.id;
    db.prepare(`
      INSERT INTO executions (id, task_id, status, start_time, end_time, total_products, exception_count)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      execution.taskId,
      execution.status,
      execution.startTime,
      execution.endTime || null,
      execution.totalProducts,
      execution.exceptionCount
    );
    return this.getById(id)!;
  },

  update(id: string, data: Partial<Omit<Execution, 'id' | 'taskName'>>): Execution | null {
    const fields = [];
    const values: any[] = [];
    
    const mappings: Record<string, string> = {
      taskId: 'task_id',
      startTime: 'start_time',
      endTime: 'end_time',
      totalProducts: 'total_products',
      exceptionCount: 'exception_count',
    };
    
    for (const [key, value] of Object.entries(data)) {
      const column = mappings[key] || key;
      fields.push(`${column} = ?`);
      values.push(value);
    }
    
    values.push(id);
    db.prepare(`UPDATE executions SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  addResult(exception: Omit<Exception, 'createdAt'>): Exception {
    const id = exception.id;
    db.prepare(`
      INSERT INTO exceptions (id, execution_id, product_id, rule_id, passed, exception_type, severity, details, remark, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      exception.executionId,
      exception.productId,
      exception.ruleId,
      exception.passed ? 1 : 0,
      exception.exceptionType,
      exception.severity,
      JSON.stringify(exception.details || {}),
      exception.remark || null,
      exception.status
    );
    
    return { ...exception, createdAt: new Date().toISOString() };
  },

  bulkAddResults(exceptions: Omit<Exception, 'createdAt'>[]): void {
    const stmt = db.prepare(`
      INSERT INTO exceptions (id, execution_id, product_id, rule_id, passed, exception_type, severity, details, remark, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const tx = db.transaction((items: typeof exceptions) => {
      for (const e of items) {
        stmt.run(
          e.id,
          e.executionId,
          e.productId,
          e.ruleId,
          e.passed ? 1 : 0,
          e.exceptionType,
          e.severity,
          JSON.stringify(e.details || {}),
          e.remark || null,
          e.status
        );
      }
    });
    
    tx(exceptions);
  },

  countToday(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const row = db.prepare('SELECT COUNT(*) as count FROM executions WHERE start_time >= ?').get(today.toISOString()) as { count: number };
    return row.count;
  },
};
