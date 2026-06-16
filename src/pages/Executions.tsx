import React, { useEffect, useState } from 'react';
import {
  Play,
  Eye,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Store,
  ListChecks,
  ChevronRight,
  X,
} from 'lucide-react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import {
  EXECUTION_STATUS_LABELS,
  EXCEPTION_SEVERITY_LABELS,
  EXCEPTION_CATEGORY_LABELS,
} from '../../shared/types';
import type { Execution, Exception } from '../../shared/types';

export default function Executions() {
  const { executions, exceptions, stores, tasks, loading, fetchExecutions, fetchExceptions, fetchStores, fetchTasks, runTask, getExceptionsByExecution } = useStore();
  const [selectedExecution, setSelectedExecution] = useState<Execution | null>(null);
  const [executionExceptions, setExecutionExceptions] = useState<Exception[]>([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchExecutions();
    fetchExceptions();
    fetchStores();
    fetchTasks();
  }, [fetchExecutions, fetchExceptions, fetchStores, fetchTasks]);

  const filteredExecutions = statusFilter === 'all'
    ? executions
    : executions?.filter(e => e.status === statusFilter);

  const handleViewDetail = async (execution: Execution) => {
    setSelectedExecution(execution);
    const result = await getExceptionsByExecution(execution.id);
    setExecutionExceptions(result || []);
    setShowDetailModal(true);
  };

  const handleRunTask = async (taskId: string) => {
    const executionId = await runTask(taskId);
    if (executionId) {
      setTimeout(() => fetchExecutions(), 3000);
    }
  };

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDuration = (start?: string, end?: string) => {
    if (!start || !end) return '-';
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const getStatusIcon = (status: Execution['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'failed': return <XCircle className="w-5 h-5 text-danger" />;
      case 'running': return <RefreshCw className="w-5 h-5 text-info animate-spin" />;
      case 'pending': return <Clock className="w-5 h-5 text-slate-400" />;
      default: return <AlertCircle className="w-5 h-5 text-slate-400" />;
    }
  };

  const getTaskName = (taskId: string) => {
    return tasks.find(t => t.id === taskId)?.name || '-';
  };

  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || '-';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">执行记录</h2>
          <p className="mt-1 text-sm text-slate-500">
            查看历史巡检执行记录，追踪任务执行状态
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => fetchExecutions()}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          刷新
        </button>
      </div>

      <div className="flex space-x-2">
        <select
          className="input w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">全部状态</option>
          <option value="completed">已完成</option>
          <option value="running">执行中</option>
          <option value="failed">执行失败</option>
          <option value="pending">等待中</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading.executions ? (
          <div className="p-12 text-center">
            <div className="animate-pulse text-slate-400">加载中...</div>
          </div>
        ) : filteredExecutions?.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500">暂无执行记录</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">状态</th>
                <th className="table-th">任务名称</th>
                <th className="table-th">商品数</th>
                <th className="table-th">异常数</th>
                <th className="table-th">开始时间</th>
                <th className="table-th">耗时</th>
                <th className="table-th text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredExecutions?.map((execution) => (
                <tr key={execution.id} className="hover:bg-slate-50 transition-colors">
                  <td className="table-td">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(execution.status)}
                      <span className={`font-medium ${
                        execution.status === 'completed' ? 'text-success' :
                        execution.status === 'running' ? 'text-info' :
                        execution.status === 'failed' ? 'text-danger' : 'text-slate-600'
                      }`}>
                        {EXECUTION_STATUS_LABELS[execution.status]}
                      </span>
                    </div>
                  </td>
                  <td className="table-td">
                    <div>
                      <p className="font-medium text-slate-900">{getTaskName(execution.taskId)}</p>
                      <div className="flex items-center mt-1 text-xs text-slate-500">
                        <Store className="w-3 h-3 mr-1" />
                        {execution.storeIds.map(id => getStoreName(id)).join(', ')}
                      </div>
                    </div>
                  </td>
                  <td className="table-td font-mono">{execution.productCount}</td>
                  <td className="table-td">
                    <span className={`font-mono font-medium ${execution.exceptionCount > 0 ? 'text-danger' : 'text-slate-600'}`}>
                      {execution.exceptionCount}
                    </span>
                  </td>
                  <td className="table-td text-slate-500">{formatDateTime(execution.startTime)}</td>
                  <td className="table-td font-mono text-slate-500">
                    {formatDuration(execution.startTime, execution.endTime)}
                  </td>
                  <td className="table-td text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center"
                        onClick={() => handleViewDetail(execution)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        详情
                      </button>
                      {execution.status === 'completed' && (
                        <button
                          className="text-slate-600 hover:text-slate-900 text-sm font-medium flex items-center"
                          onClick={() => handleRunTask(execution.taskId)}
                        >
                          <Play className="w-4 h-4 mr-1" />
                          重跑
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="执行详情"
        size="xl"
      >
        {selectedExecution && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-500 font-medium">执行状态</p>
                <div className="flex items-center mt-1 space-x-2">
                  {getStatusIcon(selectedExecution.status)}
                  <span className="font-semibold text-slate-900">
                    {EXECUTION_STATUS_LABELS[selectedExecution.status]}
                  </span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-500 font-medium">检测商品</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 font-mono">
                  {selectedExecution.productCount}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-500 font-medium">发现异常</p>
                <p className={`mt-1 text-2xl font-bold font-mono ${selectedExecution.exceptionCount > 0 ? 'text-danger' : 'text-success'}`}>
                  {selectedExecution.exceptionCount}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-500 font-medium">执行耗时</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 font-mono">
                  {formatDuration(selectedExecution.startTime, selectedExecution.endTime)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-sm text-slate-600">
              <div className="flex items-center">
                <Store className="w-4 h-4 mr-1.5 text-slate-400" />
                <span>执行店铺: {selectedExecution.storeIds.map(id => getStoreName(id)).join(', ')}</span>
              </div>
              <div className="flex items-center">
                <ListChecks className="w-4 h-4 mr-1.5 text-slate-400" />
                <span>执行规则: {selectedExecution.ruleIds.length} 条</span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h4 className="text-base font-semibold text-slate-900 mb-3">异常列表</h4>
              {executionExceptions.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <CheckCircle className="w-12 h-12 mx-auto text-success mb-2" />
                  <p>本次巡检未发现异常</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin">
                  {executionExceptions.map((exception) => (
                    <div
                      key={exception.id}
                      className="flex items-start p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className={`badge ${
                            exception.severity === 'critical' ? 'badge-danger' :
                            exception.severity === 'high' ? 'badge-warning' :
                            exception.severity === 'medium' ? 'badge-info' : 'badge-slate'
                          }`}>
                            {EXCEPTION_SEVERITY_LABELS[exception.severity]}
                          </span>
                          <span className="badge badge-slate">
                            {EXCEPTION_CATEGORY_LABELS[exception.category]}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-900 font-medium">
                          {exception.productTitle || exception.productUrl}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">{exception.message}</p>
                        {exception.remark && (
                          <p className="mt-1 text-xs text-slate-500">
                            备注: {exception.remark}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0 mt-1" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200">
              <button
                className="btn btn-secondary"
                onClick={() => setShowDetailModal(false)}
              >
                关闭
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
