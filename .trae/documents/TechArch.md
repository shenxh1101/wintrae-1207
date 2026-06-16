## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA"] --> B["状态管理 (Zustand)"]
        A --> C["路由管理 (React Router)"]
        A --> D["UI 组件库"]
        A --> E["图表库 (Recharts)"]
    end

    subgraph "服务层"
        F["Express API Server"]
        F --> G["任务调度器 (node-cron)"]
        F --> H["规则引擎"]
        F --> I["数据持久化"]
    end

    subgraph "数据层"
        J["SQLite 数据库"]
        K["本地文件存储"]
    end

    subgraph "外部服务"
        L["Excel 导出"]
        M["模拟爬虫/API 数据获取"]
    end

    B --> F
    C --> F
    F --> J
    F --> K
    H --> M
    I --> J
    L --> K
```

## 2. 技术选型说明

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **状态管理**: Zustand
- **路由管理**: React Router DOM@6
- **图表库**: Recharts
- **图标库**: Lucide React
- **后端框架**: Express@4 + TypeScript
- **任务调度**: node-cron
- **数据库**: SQLite (better-sqlite3)
- **数据导出**: xlsx (Excel 导出)
- **HTTP 客户端**: Axios

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|---------|----------|------|
| `/` | 仪表盘 | 数据概览与快捷操作 |
| `/tasks` | 任务配置 | 任务列表与商品管理 |
| `/tasks/:id` | 任务详情 | 任务配置详情 |
| `/rules` | 规则库 | 规则分类与配置 |
| `/rules/:id` | 规则详情 | 规则参数配置 |
| `/executions` | 执行记录 | 历史执行列表 |
| `/executions/:id` | 执行详情 | 单次执行结果详情 |
| `/exceptions` | 异常汇总 | 异常统计与批量处理 |

## 4. API 接口定义

```typescript
// 基础类型
interface Store {
  id: string;
  name: string;
  platform: 'taobao' | 'jd' | 'pdd' | 'douyin' | 'other';
  createdAt: string;
}

interface Product {
  id: string;
  storeId: string;
  url: string;
  title: string;
  title: string;
  price: number;
  stock: number;
  imageCount: number;
  activityStart?: {
    startTime: string;
    endTime: string;
  };
  detailModules: string[];
  createdAt: string;
}

interface Rule {
  id: string;
  name: string;
  category: 'title' | 'images' | 'price' | 'time' | 'stock' | 'detail';
  description: string;
  enabled: boolean;
  params: Record<string, any>;
  storeIds: string[];
  createdAt: string;
}

interface Task {
  id: string;
  name: string;
  storeIds: string[];
  ruleIds: string[];
  schedule: {
    type: 'daily' | 'weekly';
    time: string;
    days?: number[];
  };
  enabled: boolean;
  lastRunAt?: string;
  nextRunAt: string;
  createdAt: string;
}

interface Execution {
  id: string;
  taskId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: string;
  endTime?: string;
  totalProducts: number;
  exceptionCount: number;
  results: ExecutionResult[];
}

interface ExecutionResult {
  id: string;
  productId: string;
  ruleId: string;
  passed: boolean;
  exceptionType: string;
  severity: 'low' | 'medium' | 'high';
  details: Record<string, any>;
  remark?: string;
  status: 'pending' | 'processing' | 'resolved';
}

// API 响应格式
interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

// 接口列表
// GET /api/stores - 获取店铺列表
// POST /api/stores - 创建店铺
// PUT /api/stores/:id - 更新店铺
// DELETE /api/stores/:id - 删除店铺

// GET /api/products - 获取商品列表
// POST /api/products/import - 导入商品
// POST /api/products - 创建商品
// PUT /api/products/:id - 更新商品
// DELETE /api/products/:id - 删除商品

// GET /api/rules - 获取规则列表
// POST /api/rules - 创建规则
// PUT /api/rules/:id - 更新规则
// POST /api/rules/:id/toggle - 切换规则状态

// GET /api/tasks - 获取任务列表
// POST /api/tasks - 创建任务
// PUT /api/tasks/:id - 更新任务
// POST /api/tasks/:id/run - 立即执行任务
// POST /api/tasks/:id/toggle - 切换任务状态

// GET /api/executions - 获取执行记录
// GET /api/executions/:id - 获取执行详情

// GET /api/exceptions - 获取异常汇总
// PUT /api/exceptions/batch-remark - 批量备注
// GET /api/exceptions/export - 导出异常
```

## 5. 服务端架构

```mermaid
graph LR
    A["API 路由层"] --> B["控制器层"]
    B --> C["服务层"]
    C --> D["数据访问层"]
    D --> E["SQLite 数据库"]
    
    F["任务调度器"] --> G["巡检执行器"]
    G --> H["规则引擎"]
    H --> I["规则检测服务"]
    C --> I
    I --> D
```

**目录结构**:
```
api/
├── src/
│   ├── controllers/      # 控制器
│   ├── services/           # 业务逻辑
│   ├── repositories/     # 数据访问
│   ├── models/         # 数据模型
│   ├── middleware/     # 中间件
│   ├── routes/          # 路由定义
│   ├── engine/       # 规则引擎
│   ├── scheduler/   # 任务调度
│   ├── utils/           # 工具函数
│   └── index.ts          # 入口文件
├── data/                    # 数据库文件
└── package.json
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    STORE ||--o{ PRODUCT : "contains
    STORE }o--o{ RULE : "applies"
    TASK }o--o{ STORE : "includes"
    TASK }o--o{ RULE : "uses"
    TASK ||--o{ EXECUTION : "has"
    EXECUTION ||--o{ EXCEPTION : "contains"
    PRODUCT ||--o{ EXCEPTION : "has"
    RULE ||--o{ EXCEPTION : "detects"

    STORE {
        string id PK
        string name
        string platform
        datetime created_at
    }

    PRODUCT {
        string id PK
        string store_id FK
        string url
        string title
        decimal price
        int stock
        int image_count
        datetime created_at
    }

    RULE {
        string id PK
        string name
        string category
        text description
        boolean enabled
        text params
        datetime created_at
    }

    TASK {
        string id PK
        string name
        text schedule
        boolean enabled
        datetime last_run_at
        datetime next_run_at
        datetime created_at
    }

    EXECUTION {
        string id PK
        string task_id FK
        string status
        datetime start_time
        datetime end_time
        int total_products
        int exception_count
    }

    EXCEPTION {
        string id PK
        string execution_id FK
        string product_id FK
        string rule_id FK
        boolean passed
        string exception_type
        string severity
        text details
        string remark
        string status
        datetime created_at
    }
```

### 6.2 DDL 语句

```sql
-- 店铺表
CREATE TABLE stores (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    platform TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 商品表
CREATE TABLE products (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    url TEXT NOT NULL,
    title TEXT,
    price DECIMAL(10, 2),
    stock INTEGER,
    image_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores (id)
);

-- 规则表
CREATE TABLE rules (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    enabled INTEGER DEFAULT 1,
    params TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 规则店铺关联表
CREATE TABLE rule_stores (
    rule_id TEXT,
    store_id TEXT,
    PRIMARY KEY (rule_id, store_id),
    FOREIGN KEY (rule_id) REFERENCES rules (id),
    FOREIGN KEY (store_id) REFERENCES stores (id)
);

-- 任务表
CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    schedule TEXT NOT NULL,
    enabled INTEGER DEFAULT 1,
    last_run_at DATETIME,
    next_run_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 任务店铺关联表
CREATE TABLE task_stores (
    task_id TEXT,
    store_id TEXT,
    PRIMARY KEY (task_id, store_id),
    FOREIGN KEY (task_id) REFERENCES tasks (id),
    FOREIGN KEY (store_id) REFERENCES stores (id)
);

-- 任务规则关联表
CREATE TABLE task_rules (
    task_id TEXT,
    rule_id TEXT,
    PRIMARY KEY (task_id, rule_id),
    FOREIGN KEY (task_id) REFERENCES tasks (id),
    FOREIGN KEY (rule_id) REFERENCES rules (id)
);

-- 执行记录表
CREATE TABLE executions (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    status TEXT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    total_products INTEGER DEFAULT 0,
    exception_count INTEGER DEFAULT 0,
    FOREIGN KEY (task_id) REFERENCES tasks (id)
);

-- 异常结果表
CREATE TABLE exceptions (
    id TEXT PRIMARY KEY,
    execution_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    rule_id TEXT NOT NULL,
    passed INTEGER NOT NULL,
    exception_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    details TEXT,
    remark TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (execution_id) REFERENCES executions (id),
    FOREIGN KEY (product_id) REFERENCES products (id),
    FOREIGN KEY (rule_id) REFERENCES rules (id)
);

-- 索引
CREATE INDEX idx_exceptions_status ON exceptions(status);
CREATE INDEX idx_exceptions_severity ON exceptions(severity);
CREATE INDEX idx_executions_task_id ON executions(task_id);
CREATE INDEX idx_products_store_id ON products(store_id);
```
