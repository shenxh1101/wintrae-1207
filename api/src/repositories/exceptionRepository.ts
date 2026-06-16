import { db } from '../db';
import { Exception, ExceptionStatus, DashboardStats } from '../../../shared/types';

export const exceptionRepository = {
  getAll(filters?: {
    status?: ExceptionStatus;
    severity?: string;
    executionId?: string;
    storeId?: string;
  }): Exception[] {
    let sql = `
      SELECT ex.*, p.title as product_title, p.url as product_url, p.store_id,
             s.name as store_name, s.platform as store_platform,
             r.name as rule_name, r.category as rule_category
      FROM exceptions ex
      LEFT JOIN products p ON ex.product_id = p.id
      LEFT JOIN stores s ON p.store_id = s.id
      LEFT JOIN rules r ON ex.rule_id = r.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (filters?.status) {
      sql += ' AND ex.status = ?';
      params.push(filters.status);
    }
    if (filters?.severity) {
      sql += ' AND ex.severity = ?';
      params.push(filters.severity);
    }
    if (filters?.executionId) {
      sql += ' AND ex.execution_id = ?';
      params.push(filters.executionId);
    }
    if (filters?.storeId) {
      sql += ' AND p.store_id = ?';
      params.push(filters.storeId);
    }
    
    sql += ' ORDER BY ex.created_at DESC';
    
    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(row => ({
      id: row.id,
      executionId: row.execution_id,
      productId: row.product_id,
      ruleId: row.rule_id,
      category: row.category || row.rule_category || 'title',
      message: row.message || '',
      productTitle: row.product_title || '',
      productUrl: row.product_url || '',
      storeId: row.store_id || '',
      severity: row.severity,
      remark: row.remark,
      status: row.status,
      createdAt: row.created_at,
      product: row.product_title ? {
        id: row.product_id,
        storeId: row.store_id,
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
        id: row.store_id,
        name: row.store_name,
        platform: row.store_platform || 'other',
        createdAt: '',
      } : undefined,
    }));
  },

  getById(id: string): Exception | null {
    const row = db.prepare(`
      SELECT ex.*, p.title as product_title, p.url as product_url, p.store_id,
             s.name as store_name, s.platform as store_platform,
             r.name as rule_name, r.category as rule_category
      FROM exceptions ex
      LEFT JOIN products p ON ex.product_id = p.id
      LEFT JOIN stores s ON p.store_id = s.id
      LEFT JOIN rules r ON ex.rule_id = r.id
      WHERE ex.id = ?
    `).get(id) as any;
    
    if (!row) return null;
    
    return {
      id: row.id,
      executionId: row.execution_id,
      productId: row.product_id,
      ruleId: row.rule_id,
      passed: !!row.passed,
      exceptionType: row.exception_type,
      severity: row.severity,
      details: row.details ? JSON.parse(row.details) : {},
      remark: row.remark,
      status: row.status,
      createdAt: row.created_at,
      product: row.product_title ? {
        id: row.product_id,
        storeId: row.store_id,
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
        params: {},
        storeIds: [],
        createdAt: '',
      } : undefined,
      store: row.store_name ? {
        id: row.store_id,
        name: row.store_name,
        platform: row.store_platform,
        createdAt: '',
      } : undefined,
    };
  },

  update(id: string, data: Partial<Omit<Exception, 'id' | 'createdAt'>>): Exception | null {
    const fields = [];
    const values: any[] = [];
    
    const mappings: Record<string, string> = {
      executionId: 'execution_id',
      productId: 'product_id',
      ruleId: 'rule_id',
      exceptionType: 'exception_type',
    };
    
    for (const [key, value] of Object.entries(data)) {
      if (key === 'details') continue;
      const column = mappings[key] || key;
      fields.push(`${column} = ?`);
      values.push(value);
    }
    
    if (data.details !== undefined) {
      fields.push('details = ?');
      values.push(JSON.stringify(data.details));
    }
    
    values.push(id);
    db.prepare(`UPDATE exceptions SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  batchUpdate(ids: string[], data: Partial<Pick<Exception, 'status' | 'remark'>>): number {
    if (ids.length === 0) return 0;
    
    const placeholders = ids.map(() => '?').join(', ');
    const fields = [];
    const values: any[] = [];
    
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }
    if (data.remark !== undefined) {
      fields.push('remark = ?');
      values.push(data.remark);
    }
    
    values.push(...ids);
    const result = db.prepare(`UPDATE exceptions SET ${fields.join(', ')} WHERE id IN (${placeholders})`).run(...values);
    return result.changes;
  },

  count(): number {
    const row = db.prepare('SELECT COUNT(*) as count FROM exceptions').get() as { count: number };
    return row.count;
  },

  countByStatus(status: ExceptionStatus): number {
    const row = db.prepare('SELECT COUNT(*) as count FROM exceptions WHERE status = ?').get(status) as { count: number };
    return row.count;
  },

  countByType(): { type: string; count: number }[] {
    return db.prepare(`
      SELECT exception_type as type, COUNT(*) as count 
      FROM exceptions 
      GROUP BY exception_type 
      ORDER BY count DESC
    `).all() as { type: string; count: number }[];
  },

  getExceptionTrend(days: number = 7): { date: string; count: number }[] {
    const rows = db.prepare(`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM exceptions
      WHERE created_at >= DATE('now', ?)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `).all(`-${days} days`) as { date: string; count: number }[];
    
    return rows;
  },

  getStoreExceptionRank(): { storeName: string; count: number }[] {
    return db.prepare(`
      SELECT s.name as storeName, COUNT(*) as count
      FROM exceptions ex
      JOIN products p ON ex.product_id = p.id
      JOIN stores s ON p.store_id = s.id
      GROUP BY s.id
      ORDER BY count DESC
      LIMIT 10
    `).all() as { storeName: string; count: number }[];
  },

  getDashboardStats(): DashboardStats {
    const totalExceptions = this.count();
    const pendingExceptions = this.countByStatus('pending');
    const todayExecutions = db.prepare('SELECT COUNT(*) as count FROM executions WHERE DATE(start_time) = DATE("now")').get() as { count: number };
    const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };

    return {
      totalExceptions,
      pendingExceptions,
      todayExecutions: todayExecutions.count,
      totalProducts: totalProducts.count,
      exceptionTrend: this.getExceptionTrend(7),
      storeExceptionRank: this.getStoreExceptionRank(),
      exceptionByType: this.countByType(),
    };
  },
};
