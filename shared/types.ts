export interface Store {
  id: string;
  name: string;
  platform: 'taobao' | 'jd' | 'pdd' | 'douyin' | 'other';
  createdAt: string;
}

export interface Product {
  id: string;
  storeId: string;
  url: string;
  title: string;
  price: number;
  stock: number;
  imageCount: number;
  activityStartTime?: string;
  activityEndTime?: string;
  detailModules: string[];
  createdAt: string;
}

export type RuleCategory = 'title' | 'images' | 'price' | 'time' | 'stock' | 'detail';

export interface Rule {
  id: string;
  name: string;
  category: RuleCategory;
  description: string;
  enabled: boolean;
  severity: ExceptionSeverity;
  params: Record<string, any>;
  storeIds: string[];
  createdAt: string;
}

export interface TaskSchedule {
  type: 'daily' | 'weekly';
  time: string;
  days?: number[];
}

export interface Task {
  id: string;
  name: string;
  storeIds: string[];
  ruleIds: string[];
  schedule: TaskSchedule;
  enabled: boolean;
  lastRunAt?: string;
  nextRunAt: string;
  createdAt: string;
}

export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface Execution {
  id: string;
  taskId: string;
  status: ExecutionStatus;
  startTime: string;
  endTime?: string;
  totalProducts: number;
  productCount: number;
  exceptionCount: number;
  storeIds: string[];
  ruleIds: string[];
  taskName?: string;
}

export type ExceptionSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ExceptionStatus = 'pending' | 'processing' | 'resolved';

export interface Exception {
  id: string;
  executionId: string;
  productId: string;
  ruleId: string;
  category: RuleCategory;
  message: string;
  productTitle: string;
  productUrl: string;
  storeId: string;
  severity: ExceptionSeverity;
  remark?: string;
  status: ExceptionStatus;
  createdAt: string;
  product?: Product;
  rule?: Rule;
  store?: Store;
}

export interface ExecutionWithDetails extends Execution {
  results: Exception[];
}

export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

export interface DashboardStats {
  totalExceptions: number;
  pendingExceptions: number;
  todayExecutions: number;
  totalProducts: number;
  exceptionTrend: { date: string; count: number }[];
  storeExceptionRank: { storeName: string; count: number }[];
  exceptionByType: { type: string; count: number }[];
}

export const RULE_CATEGORY_LABELS: Record<RuleCategory, string> = {
  title: '标题检测',
  images: '主图检测',
  price: '价格检测',
  time: '时间检测',
  stock: '库存检测',
  detail: '详情页检测',
};

export const PLATFORM_LABELS: Record<string, string> = {
  taobao: '淘宝',
  jd: '京东',
  pdd: '拼多多',
  douyin: '抖音',
  other: '其他',
};

export const SEVERITY_LABELS: Record<ExceptionSeverity, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

export const STATUS_LABELS: Record<ExceptionStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  resolved: '已解决',
};

export const EXECUTION_STATUS_LABELS: Record<ExecutionStatus, string> = {
  pending: '等待中',
  running: '执行中',
  completed: '已完成',
  failed: '失败',
};

export const EXCEPTION_SEVERITY_LABELS: Record<ExceptionSeverity, string> = {
  critical: '严重',
  high: '高',
  medium: '中',
  low: '低',
};

export const EXCEPTION_CATEGORY_LABELS: Record<RuleCategory, string> = {
  title: '标题异常',
  images: '主图异常',
  price: '价格异常',
  time: '活动异常',
  stock: '库存异常',
  detail: '详情异常',
};

export const EXCEPTION_STATUS_LABELS: Record<ExceptionStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  resolved: '已解决',
};

export const RULE_SEVERITY_LABELS: Record<ExceptionSeverity, string> = {
  critical: '严重',
  high: '高',
  medium: '中',
  low: '低',
};

export const RULE_CATEGORY_COLORS: Record<RuleCategory, { bg: string; text: string; badge: string }> = {
  title: { bg: 'bg-blue-50', text: 'text-blue-600', badge: 'badge-info' },
  images: { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'badge-slate' },
  price: { bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'badge-success' },
  time: { bg: 'bg-amber-50', text: 'text-amber-600', badge: 'badge-warning' },
  stock: { bg: 'bg-red-50', text: 'text-red-600', badge: 'badge-danger' },
  detail: { bg: 'bg-indigo-50', text: 'text-indigo-600', badge: 'badge-info' },
};
