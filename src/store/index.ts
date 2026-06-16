import { create } from 'zustand';
import type {
  Store,
  Product,
  Rule,
  Task,
  Execution,
  ExecutionWithDetails,
  Exception,
  DashboardStats,
} from '../../shared/types';
import { apiClient } from '../utils/api';

interface AppState {
  stores: Store[];
  products: Product[];
  rules: Rule[];
  tasks: Task[];
  executions: Execution[];
  currentExecution: ExecutionWithDetails | null;
  exceptions: Exception[];
  dashboardStats: DashboardStats | null;
  loading: Record<string, boolean>;
  
  fetchStores: () => Promise<void>;
  fetchProducts: (storeId?: string) => Promise<void>;
  fetchRules: () => Promise<void>;
  fetchTasks: () => Promise<void>;
  fetchExecutions: (taskId?: string) => Promise<void>;
  fetchExecutionDetails: (id: string) => Promise<void>;
  fetchExceptions: (filters?: any) => Promise<void>;
  fetchDashboardStats: () => Promise<void>;
  
  addStore: (data: { name: string; platform: string }) => Promise<void>;
  updateStore: (id: string, data: Partial<Store>) => Promise<void>;
  deleteStore: (id: string) => Promise<void>;
  
  addProduct: (data: Partial<Product>) => Promise<void>;
  importProducts: (data: { products: Partial<Product>[]; storeId?: string }) => Promise<void>;
  updateProduct: (id: string, data: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  
  addRule: (data: Partial<Rule>) => Promise<void>;
  updateRule: (id: string, data: Partial<Rule>) => Promise<void>;
  toggleRule: (id: string) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  
  addTask: (data: Partial<Task>) => Promise<void>;
  updateTask: (id: string, data: Partial<Task>) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  runTask: (id: string) => Promise<string | undefined>;
  deleteTask: (id: string) => Promise<void>;
  
  updateException: (id: string, data: Partial<Exception>) => Promise<void>;
  batchUpdateExceptions: (data: { ids: string[]; status?: string; remark?: string }) => Promise<void>;
  exportExceptions: (filters?: any) => Promise<void>;
  getExceptionsByExecution: (executionId: string) => Promise<Exception[] | undefined>;
}

export const useStore = create<AppState>((set, get) => ({
  stores: [],
  products: [],
  rules: [],
  tasks: [],
  executions: [],
  currentExecution: null,
  exceptions: [],
  dashboardStats: null,
  loading: {},

  fetchStores: async () => {
    set({ loading: { ...get().loading, stores: true } });
    try {
      const res = await apiClient.stores.getAll();
      set({ stores: res.data });
    } finally {
      set({ loading: { ...get().loading, stores: false } });
    }
  },

  fetchProducts: async (storeId?: string) => {
    set({ loading: { ...get().loading, products: true } });
    try {
      const res = await apiClient.products.getAll(storeId);
      set({ products: res.data });
    } finally {
      set({ loading: { ...get().loading, products: false } });
    }
  },

  fetchRules: async () => {
    set({ loading: { ...get().loading, rules: true } });
    try {
      const res = await apiClient.rules.getAll();
      set({ rules: res.data });
    } finally {
      set({ loading: { ...get().loading, rules: false } });
    }
  },

  fetchTasks: async () => {
    set({ loading: { ...get().loading, tasks: true } });
    try {
      const res = await apiClient.tasks.getAll();
      set({ tasks: res.data });
    } finally {
      set({ loading: { ...get().loading, tasks: false } });
    }
  },

  fetchExecutions: async (taskId?: string) => {
    set({ loading: { ...get().loading, executions: true } });
    try {
      const res = await apiClient.executions.getAll(taskId);
      set({ executions: res.data });
    } finally {
      set({ loading: { ...get().loading, executions: false } });
    }
  },

  fetchExecutionDetails: async (id: string) => {
    set({ loading: { ...get().loading, currentExecution: true } });
    try {
      const res = await apiClient.executions.getById(id);
      set({ currentExecution: res.data });
    } finally {
      set({ loading: { ...get().loading, currentExecution: false } });
    }
  },

  fetchExceptions: async (filters?: any) => {
    set({ loading: { ...get().loading, exceptions: true } });
    try {
      const res = await apiClient.exceptions.getAll(filters);
      set({ exceptions: res.data });
    } finally {
      set({ loading: { ...get().loading, exceptions: false } });
    }
  },

  fetchDashboardStats: async () => {
    set({ loading: { ...get().loading, dashboardStats: true } });
    try {
      const res = await apiClient.exceptions.getDashboardStats();
      set({ dashboardStats: res.data });
    } finally {
      set({ loading: { ...get().loading, dashboardStats: false } });
    }
  },

  addStore: async (data) => {
    await apiClient.stores.create(data);
    await get().fetchStores();
  },

  updateStore: async (id, data) => {
    await apiClient.stores.update(id, data);
    await get().fetchStores();
  },

  deleteStore: async (id) => {
    await apiClient.stores.delete(id);
    await get().fetchStores();
  },

  addProduct: async (data) => {
    await apiClient.products.create(data);
    await get().fetchProducts();
  },

  importProducts: async (data) => {
    await apiClient.products.import(data);
    await get().fetchProducts();
  },

  updateProduct: async (id, data) => {
    await apiClient.products.update(id, data);
    await get().fetchProducts();
  },

  deleteProduct: async (id) => {
    await apiClient.products.delete(id);
    await get().fetchProducts();
  },

  addRule: async (data) => {
    await apiClient.rules.create(data);
    await get().fetchRules();
  },

  updateRule: async (id, data) => {
    await apiClient.rules.update(id, data);
    await get().fetchRules();
  },

  toggleRule: async (id) => {
    await apiClient.rules.toggle(id);
    await get().fetchRules();
  },

  deleteRule: async (id) => {
    await apiClient.rules.delete(id);
    await get().fetchRules();
  },

  addTask: async (data) => {
    await apiClient.tasks.create(data);
    await get().fetchTasks();
  },

  updateTask: async (id, data) => {
    await apiClient.tasks.update(id, data);
    await get().fetchTasks();
  },

  toggleTask: async (id) => {
    await apiClient.tasks.toggle(id);
    await get().fetchTasks();
  },

  runTask: async (id) => {
    const res = await apiClient.tasks.run(id);
    await get().fetchExecutions();
    return res.data?.executionId;
  },

  deleteTask: async (id) => {
    await apiClient.tasks.delete(id);
    await get().fetchTasks();
  },

  updateException: async (id, data) => {
    await apiClient.exceptions.update(id, data);
    await get().fetchExceptions();
    if (get().currentExecution) {
      await get().fetchExecutionDetails(get().currentExecution.id);
    }
  },

  batchUpdateExceptions: async (data) => {
    await apiClient.exceptions.batchUpdate(data);
    await get().fetchExceptions();
    if (get().currentExecution) {
      await get().fetchExecutionDetails(get().currentExecution.id);
    }
  },

  exportExceptions: async (filters?: any) => {
    const res = await apiClient.exceptions.export(filters);
    const blob = new Blob([res as any], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `异常汇总_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },

  getExceptionsByExecution: async (executionId: string) => {
    try {
      const res = await apiClient.executions.getExceptions(executionId);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch execution exceptions:', error);
      return undefined;
    }
  },
}));
