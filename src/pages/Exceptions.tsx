import React, { useEffect, useState } from 'react';
import {
  Download,
  Edit2,
  CheckCircle,
  AlertTriangle,
  Filter,
  Store,
  MessageSquare,
  RefreshCw,
  CheckSquare,
  Square,
} from 'lucide-react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import {
  EXCEPTION_SEVERITY_LABELS,
  EXCEPTION_CATEGORY_LABELS,
  EXCEPTION_STATUS_LABELS,
  RULE_CATEGORY_COLORS,
} from '../../shared/types';
import type { Exception } from '../../shared/types';

export default function Exceptions() {
  const { exceptions, stores, rules, dashboardStats, loading, fetchExceptions, fetchStores, fetchRules, fetchDashboardStats, updateException, batchUpdateExceptions, exportExceptions } = useStore();
  
  const [selectedExceptions, setSelectedExceptions] = useState<string[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showRemarkModal, setShowRemarkModal] = useState(false);
  const [selectedException, setSelectedException] = useState<Exception | null>(null);
  const [remarkText, setRemarkText] = useState('');
  
  const [filters, setFilters] = useState({
    severity: 'all',
    category: 'all',
    status: 'all',
    storeId: '',
  });

  useEffect(() => {
    fetchExceptions();
    fetchStores();
    fetchRules();
    fetchDashboardStats();
  }, [fetchExceptions, fetchStores, fetchRules, fetchDashboardStats]);

  const filteredExceptions = exceptions?.filter(exc => {
    if (filters.severity !== 'all' && exc.severity !== filters.severity) return false;
    if (filters.category !== 'all' && exc.category !== filters.category) return false;
    if (filters.status !== 'all' && exc.status !== filters.status) return false;
    if (filters.storeId && exc.storeId !== filters.storeId) return false;
    return true;
  });

  const handleSelectAll = () => {
    if (selectedExceptions.length === filteredExceptions?.length) {
      setSelectedExceptions([]);
    } else {
      setSelectedExceptions(filteredExceptions?.map(e => e.id) || []);
    }
  };

  const handleSelect = (id: string) => {
    if (selectedExceptions.includes(id)) {
      setSelectedExceptions(selectedExceptions.filter(i => i !== id));
    } else {
      setSelectedExceptions([...selectedExceptions, id]);
    }
  };

  const handleBatchUpdate = async (updates: { status?: Exception['status']; remark?: string }) => {
    await batchUpdateExceptions({
      ids: selectedExceptions,
      ...updates,
    });
    setShowBatchModal(false);
    setSelectedExceptions([]);
    fetchExceptions();
  };

  const handleRemarkSave = async () => {
    if (!selectedException || !remarkText.trim()) return;
    await updateException(selectedException.id, {
      remark: remarkText.trim(),
    });
    setShowRemarkModal(false);
    setRemarkText('');
    fetchExceptions();
  };

  const handleExport = async () => {
    await exportExceptions(filters);
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || '-';
  };

  const getRuleName = (ruleId: string) => {
    return rules.find(r => r.id === ruleId)?.name || '-';
  };

  const pendingCount = exceptions?.filter(e => e.status === 'pending').length || 0;
  const processingCount = exceptions?.filter(e => e.status === 'processing').length || 0;
  const resolvedCount = exceptions?.filter(e => e.status === 'resolved').length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">异常汇总</h2>
          <p className="mt-1 text-sm text-slate-500">
            汇总展示所有异常问题，支持批量处理和导出
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            className="btn btn-secondary"
            onClick={() => fetchExceptions()}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            刷新
          </button>
          <button
            className="btn btn-primary"
            onClick={handleExport}
          >
            <Download className="w-4 h-4 mr-2" />
            导出待处理表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 bg-gradient-to-br from-red-50 to-red-100/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">待处理</p>
              <p className="mt-1 text-3xl font-bold text-red-700 font-mono">{pendingCount}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        <div className="card p-5 bg-gradient-to-br from-amber-50 to-amber-100/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-600 font-medium">处理中</p>
              <p className="mt-1 text-3xl font-bold text-amber-700 font-mono">{processingCount}</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-lg">
              <MessageSquare className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
        <div className="card p-5 bg-gradient-to-br from-emerald-50 to-emerald-100/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-emerald-600 font-medium">已解决</p>
              <p className="mt-1 text-3xl font-bold text-emerald-700 font-mono">{resolvedCount}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600 font-medium">筛选:</span>
          </div>
          
          <select
            className="input w-auto"
            value={filters.severity}
            onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
          >
            <option value="all">全部严重程度</option>
            <option value="critical">严重</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>

          <select
            className="input w-auto"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="all">全部类型</option>
            <option value="title">标题异常</option>
            <option value="images">主图异常</option>
            <option value="price">价格异常</option>
            <option value="time">活动异常</option>
            <option value="stock">库存异常</option>
            <option value="detail">详情异常</option>
          </select>

          <select
            className="input w-auto"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">全部状态</option>
            <option value="pending">待处理</option>
            <option value="processing">处理中</option>
            <option value="resolved">已解决</option>
          </select>

          <select
            className="input w-auto"
            value={filters.storeId}
            onChange={(e) => setFilters({ ...filters, storeId: e.target.value })}
          >
            <option value="">全部店铺</option>
            {stores?.map((store) => (
              <option key={store.id} value={store.id}>{store.name}</option>
            ))}
          </select>
        </div>

        {selectedExceptions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm text-slate-600">
              已选择 <span className="font-semibold text-primary-600">{selectedExceptions.length}</span> 条异常
            </span>
            <div className="flex space-x-2">
              <button
                className="btn btn-success btn-sm"
                onClick={() => handleBatchUpdate({ status: 'resolved' })}
              >
                <CheckCircle className="w-4 h-4 mr-1.5" />
                标记已解决
              </button>
              <button
                className="btn btn-info btn-sm"
                onClick={() => handleBatchUpdate({ status: 'processing' })}
              >
                <MessageSquare className="w-4 h-4 mr-1.5" />
                标记处理中
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setShowBatchModal(true)}
              >
                <MessageSquare className="w-4 h-4 mr-1.5" />
                批量备注
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        {loading.exceptions ? (
          <div className="p-12 text-center">
            <div className="animate-pulse text-slate-400">加载中...</div>
          </div>
        ) : filteredExceptions?.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle className="w-12 h-12 mx-auto text-success mb-3" />
            <p className="text-slate-500">暂无异常记录</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th w-10">
                  <button
                    onClick={handleSelectAll}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    {selectedExceptions.length === filteredExceptions?.length ? (
                      <CheckSquare className="w-5 h-5 text-primary-500" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="table-th">商品</th>
                <th className="table-th">店铺</th>
                <th className="table-th">类型</th>
                <th className="table-th">严重程度</th>
                <th className="table-th">异常描述</th>
                <th className="table-th">状态</th>
                <th className="table-th">发现时间</th>
                <th className="table-th text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredExceptions?.map((exception) => (
                <tr key={exception.id} className={`hover:bg-slate-50 transition-colors ${selectedExceptions.includes(exception.id) ? 'bg-primary-50' : ''}`}>
                  <td className="table-td">
                    <button
                      onClick={() => handleSelect(exception.id)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      {selectedExceptions.includes(exception.id) ? (
                        <CheckSquare className="w-5 h-5 text-primary-500" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>
                  </td>
                  <td className="table-td">
                    <div>
                      <p className="font-medium text-slate-900 max-w-xs truncate">
                        {exception.productTitle || '未设置标题'}
                      </p>
                      <p className="text-xs text-slate-500 truncate max-w-xs">
                        {exception.productUrl}
                      </p>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className="badge badge-slate">{getStoreName(exception.storeId)}</span>
                  </td>
                  <td className="table-td">
                    <span className={`badge ${RULE_CATEGORY_COLORS[exception.category].badge}`}>
                      {EXCEPTION_CATEGORY_LABELS[exception.category]}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className={`badge ${
                      exception.severity === 'critical' ? 'badge-danger' :
                      exception.severity === 'high' ? 'badge-warning' :
                      exception.severity === 'medium' ? 'badge-info' : 'badge-slate'
                    }`}>
                      {EXCEPTION_SEVERITY_LABELS[exception.severity]}
                    </span>
                  </td>
                  <td className="table-td">
                    <div>
                      <p className="text-sm text-slate-700 max-w-xs truncate">{exception.message}</p>
                      {exception.remark && (
                        <p className="text-xs text-primary-600 mt-0.5">
                          备注: {exception.remark}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="table-td">
                    <span className={`badge ${
                      exception.status === 'resolved' ? 'badge-success' :
                      exception.status === 'processing' ? 'badge-info' : 'badge-warning'
                    }`}>
                      {EXCEPTION_STATUS_LABELS[exception.status]}
                    </span>
                  </td>
                  <td className="table-td text-slate-500 text-sm">
                    {formatDateTime(exception.createdAt)}
                  </td>
                  <td className="table-td text-right">
                    <button
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center justify-end ml-auto"
                      onClick={() => {
                        setSelectedException(exception);
                        setRemarkText(exception.remark || '');
                        setShowRemarkModal(true);
                      }}
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      备注
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        isOpen={showRemarkModal}
        onClose={() => setShowRemarkModal(false)}
        title="添加备注"
      >
        <div className="space-y-4">
          {selectedException && (
            <>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600">
                  <span className="font-medium">商品:</span>{' '}
                  {selectedException.productTitle || selectedException.productUrl}
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  <span className="font-medium">异常:</span> {selectedException.message}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  备注内容
                </label>
                <textarea
                  className="input min-h-[100px]"
                  placeholder="请输入处理备注..."
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                />
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowRemarkModal(false)}
                >
                  取消
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleRemarkSave}
                  disabled={!remarkText.trim()}
                >
                  保存
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        title="批量备注"
      >
        <div className="space-y-4">
          <div className="p-3 bg-primary-50 rounded-lg">
            <p className="text-sm text-primary-700">
              已选择 <span className="font-semibold">{selectedExceptions.length}</span> 条异常记录
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              备注内容
            </label>
            <textarea
              className="input min-h-[100px]"
              placeholder="请输入批量备注内容..."
              value={remarkText}
              onChange={(e) => setRemarkText(e.target.value)}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <button
              className="btn btn-secondary"
              onClick={() => setShowBatchModal(false)}
            >
              取消
            </button>
            <button
              className="btn btn-primary"
              onClick={() => handleBatchUpdate({ remark: remarkText.trim() })}
              disabled={!remarkText.trim()}
            >
              批量添加
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
