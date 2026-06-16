import axios from 'axios';
import type {
  Store,
  Product,
  Rule,
  Task,
  Execution,
  ExecutionWithDetails,
  Exception,
  DashboardStats,
  ApiResponse,
} from '../../shared/types';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const apiClient = {
  stores: {
    getAll: () => api.get<any, ApiResponse<Store[]>>('/stores'),
    getById: (id: string) => api.get<any, ApiResponse<Store>>(`/stores/${id}`),
    create: (data: { name: string; platform: string }) =>
      api.post<any, ApiResponse<Store>>('/stores', data),
    update: (id: string, data: Partial<Store>) =>
      api.put<any, ApiResponse<Store>>(`/stores/${id}`, data),
    delete: (id: string) => api.delete<any, ApiResponse<null>>(`/stores/${id}`),
  },

  products: {
    getAll: (storeId?: string) =>
      api.get<any, ApiResponse<Product[]>>('/products', { params: { storeId } }),
    getById: (id: string) => api.get<any, ApiResponse<Product>>(`/products/${id}`),
    create: (data: Partial<Product>) =>
      api.post<any, ApiResponse<Product>>('/products', data),
    import: (data: { products: Partial<Product>[]; storeId?: string }) =>
      api.post<any, ApiResponse<{ count: number; products: Product[] }>>('/products/import', data),
    update: (id: string, data: Partial<Product>) =>
      api.put<any, ApiResponse<Product>>(`/products/${id}`, data),
    delete: (id: string) => api.delete<any, ApiResponse<null>>(`/products/${id}`),
  },

  rules: {
    getAll: () => api.get<any, ApiResponse<Rule[]>>('/rules'),
    getById: (id: string) => api.get<any, ApiResponse<Rule>>(`/rules/${id}`),
    create: (data: Partial<Rule>) =>
      api.post<any, ApiResponse<Rule>>('/rules', data),
    update: (id: string, data: Partial<Rule>) =>
      api.put<any, ApiResponse<Rule>>(`/rules/${id}`, data),
    toggle: (id: string) =>
      api.post<any, ApiResponse<Rule>>(`/rules/${id}/toggle`),
    delete: (id: string) => api.delete<any, ApiResponse<null>>(`/rules/${id}`),
  },

  tasks: {
    getAll: () => api.get<any, ApiResponse<Task[]>>('/tasks'),
    getById: (id: string) => api.get<any, ApiResponse<Task>>(`/tasks/${id}`),
    create: (data: Partial<Task>) =>
      api.post<any, ApiResponse<Task>>('/tasks', data),
    update: (id: string, data: Partial<Task>) =>
      api.put<any, ApiResponse<Task>>(`/tasks/${id}`, data),
    toggle: (id: string) =>
      api.post<any, ApiResponse<Task>>(`/tasks/${id}/toggle`),
    run: (id: string) =>
      api.post<any, ApiResponse<{ executionId: string }>>(`/tasks/${id}/run`),
    delete: (id: string) => api.delete<any, ApiResponse<null>>(`/tasks/${id}`),
  },

  executions: {
    getAll: (taskId?: string) =>
      api.get<any, ApiResponse<Execution[]>>('/executions', { params: { taskId } }),
    getById: (id: string) =>
      api.get<any, ApiResponse<ExecutionWithDetails>>(`/executions/${id}`),
    getExceptions: (executionId: string) =>
      api.get<any, ApiResponse<Exception[]>>(`/executions/${executionId}/exceptions`),
  },

  exceptions: {
    getAll: (filters?: {
      status?: string;
      severity?: string;
      executionId?: string;
      storeId?: string;
    }) => api.get<any, ApiResponse<Exception[]>>('/exceptions', { params: filters }),
    getDashboardStats: () =>
      api.get<any, ApiResponse<DashboardStats>>('/exceptions/dashboard/stats'),
    update: (id: string, data: Partial<Exception>) =>
      api.put<any, ApiResponse<Exception>>(`/exceptions/${id}`, data),
    batchUpdate: (data: { ids: string[]; status?: string; remark?: string }) =>
      api.put<any, ApiResponse<{ updated: number }>>('/exceptions/batch/update', data),
    export: (filters?: {
      status?: string;
      severity?: string;
      executionId?: string;
      storeId?: string;
    }) =>
      api.get('/exceptions/export', {
        params: filters,
        responseType: 'blob',
      }),
  },
};
