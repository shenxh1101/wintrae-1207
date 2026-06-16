import React, { useEffect, useState } from 'react';
import {
  Plus,
  Play,
  Edit2,
  Trash2,
  Store,
  Link,
  Upload,
  ListChecks,
  Clock,
  Calendar,
  CheckSquare,
  X,
} from 'lucide-react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import Switch from '../components/Switch';
import {
  RULE_CATEGORY_LABELS,
  PLATFORM_LABELS,
  EXECUTION_STATUS_LABELS,
} from '../../shared/types';
import type { Task, TaskSchedule } from '../../shared/types';

export default function Tasks() {
  const {
    tasks,
    stores,
    products,
    rules,
    executions,
    loading,
    fetchTasks,
    fetchStores,
    fetchProducts,
    fetchRules,
    fetchExecutions,
    addTask,
    updateTask,
    toggleTask,
    runTask,
    deleteTask,
    addStore,
    addProduct,
    importProducts,
  } = useStore();

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState<string>('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeTab, setActiveTab] = useState<'tasks' | 'products' | 'stores'>('tasks');

  const [taskForm, setTaskForm] = useState({
    name: '',
    storeIds: [] as string[],
    ruleIds: [] as string[],
    schedule: {
      type: 'daily' as const,
      time: '09:00',
      days: [1, 2, 3, 4, 5],
    } as TaskSchedule,
  });

  const [storeForm, setStoreForm] = useState({
    name: '',
    platform: 'taobao' as const,
  });

  const [productForm, setProductForm] = useState({
    url: '',
    title: '',
    price: '',
    stock: '',
    imageCount: '',
  });

  const [importText, setImportText] = useState('');

  useEffect(() => {
    fetchTasks();
    fetchStores();
    fetchProducts();
    fetchRules();
    fetchExecutions();
  }, [fetchTasks, fetchStores, fetchProducts, fetchRules, fetchExecutions]);

  const handleSaveTask = async () => {
    if (editingTask) {
      await updateTask(editingTask.id, taskForm);
    } else {
      await addTask(taskForm);
    }
    setShowTaskModal(false);
    resetTaskForm();
  };

  const resetTaskForm = () => {
    setTaskForm({
      name: '',
      storeIds: [],
      ruleIds: [],
      schedule: {
        type: 'daily',
        time: '09:00',
        days: [1, 2, 3, 4, 5],
      },
    });
    setEditingTask(null);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskForm({
      name: task.name,
      storeIds: task.storeIds,
      ruleIds: task.ruleIds,
      schedule: task.schedule,
    });
    setShowTaskModal(true);
  };

  const handleSaveStore = async () => {
    await addStore(storeForm);
    setShowStoreModal(false);
    setStoreForm({ name: '', platform: 'taobao' });
  };

  const handleSaveProduct = async () => {
    if (!selectedStore) return;
    await addProduct({
      ...productForm,
      storeId: selectedStore,
      price: parseFloat(productForm.price) || 0,
      stock: parseInt(productForm.stock) || 0,
      imageCount: parseInt(productForm.imageCount) || 0,
      detailModules: [],
    });
    setShowProductModal(false);
    setProductForm({ url: '', title: '', price: '', stock: '', imageCount: '' });
  };

  const handleImportProducts = async () => {
    if (!selectedStore || !importText.trim()) return;
    
    const lines = importText.trim().split('\n');
    const products = lines
      .map(line => line.trim())
      .filter(line => line)
      .map(line => ({
        url: line,
        title: '',
        price: 0,
        stock: 0,
        imageCount: 0,
        detailModules: [],
      }));

    await importProducts({ products, storeId: selectedStore });
    setImportText('');
    setShowProductModal(false);
  };

  const handleRunTask = async (taskId: string) => {
    const executionId = await runTask(taskId);
    if (executionId) {
      setTimeout(() => fetchExecutions(), 3000);
    }
  };

  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || '-';
  };

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">任务配置</h2>
          <p className="mt-1 text-sm text-slate-500">
            管理巡检任务、商品清单和店铺信息
          </p>
        </div>
      </div>

      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg w-fit">
        {[
          { key: 'tasks', label: '任务列表', icon: ListChecks },
          { key: 'products', label: '商品管理', icon: Link },
          { key: 'stores', label: '店铺管理', icon: Store },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-all ${
              activeTab === tab.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <select className="input w-auto">
                <option>全部状态</option>
                <option>已启用</option>
                <option>已停用</option>
              </select>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => {
                resetTaskForm();
                setShowTaskModal(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              新建任务
            </button>
          </div>

          {loading.tasks ? (
            <div className="card p-12 text-center">
              <div className="animate-pulse text-slate-400">加载中...</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks?.map((task) => {
                const lastExecution = executions?.find(e => e.taskId === task.id);
                return (
                  <div key={task.id} className="card card-hover p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-base font-semibold text-slate-900 truncate">
                            {task.name}
                          </h4>
                          <span className={`badge ${task.enabled ? 'badge-success' : 'badge-slate'}`}>
                            {task.enabled ? '已启用' : '已停用'}
                          </span>
                        </div>
                        
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center text-sm text-slate-600">
                            <Store className="w-4 h-4 mr-2 text-slate-400" />
                            <span className="truncate">
                              {task.storeIds.map(id => getStoreName(id)).join(', ')}
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-slate-600">
                            <CheckSquare className="w-4 h-4 mr-2 text-slate-400" />
                            <span>{task.ruleIds.length} 条检测规则</span>
                          </div>
                          <div className="flex items-center text-sm text-slate-600">
                            <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                            <span>
                              {task.schedule.type === 'daily' ? '每日' : '每周'} {task.schedule.time}
                              {task.schedule.type === 'weekly' && task.schedule.days && (
                                <span className="ml-1">
                                  ({task.schedule.days.map(d => `周${weekDays[d]}`).join(',')})
                                </span>
                              )}
                            </span>
                          </div>
                        </div>

                        {lastExecution && (
                          <div className="mt-3 pt-3 border-t border-slate-100">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-500">上次执行</span>
                              <span className={`badge ${
                                lastExecution.status === 'completed' ? 'badge-success' :
                                lastExecution.status === 'running' ? 'badge-info' :
                                lastExecution.status === 'failed' ? 'badge-danger' : 'badge-slate'
                              }`}>
                                {EXECUTION_STATUS_LABELS[lastExecution.status]}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              {formatDateTime(lastExecution.startTime)} · 发现 {lastExecution.exceptionCount} 条异常
                            </div>
                          </div>
                        )}

                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs text-slate-400">
                            下次执行: {formatDateTime(task.nextRunAt)}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Switch
                              checked={task.enabled}
                              onChange={() => toggleTask(task.id)}
                            />
                            <button
                              className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-slate-100 rounded transition-colors"
                              onClick={() => handleEditTask(task)}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                              onClick={() => handleRunTask(task.id)}
                            >
                              <Play className="w-4 h-4" />
                            </button>
                            <button
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded transition-colors"
                              onClick={() => deleteTask(task.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {tasks?.length === 0 && (
                <div className="col-span-full card p-12 text-center">
                  <ListChecks className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                  <p className="text-slate-500">暂无任务，点击右上角创建新任务</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <select
                className="input w-auto"
                value={selectedStore}
                onChange={(e) => {
                  setSelectedStore(e.target.value);
                  fetchProducts(e.target.value || undefined);
                }}
              >
                <option value="">全部店铺</option>
                {stores?.map((store) => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>
            <div className="flex space-x-2">
              <button
                className="btn btn-secondary"
                onClick={() => setShowProductModal(true)}
                disabled={!selectedStore}
              >
                <Upload className="w-4 h-4 mr-2" />
                批量导入
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowProductModal(true)}
                disabled={!selectedStore}
              >
                <Plus className="w-4 h-4 mr-2" />
                添加商品
              </button>
            </div>
          </div>

          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">商品</th>
                  <th className="table-th">店铺</th>
                  <th className="table-th">价格</th>
                  <th className="table-th">库存</th>
                  <th className="table-th">主图数</th>
                  <th className="table-th">创建时间</th>
                  <th className="table-th text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading.products ? (
                  <tr>
                    <td colSpan={7} className="table-td text-center py-8">
                      <div className="animate-pulse text-slate-400">加载中...</div>
                    </td>
                  </tr>
                ) : products?.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="table-td text-center py-12">
                      <Link className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                      <p className="text-slate-500">
                        {selectedStore ? '该店铺暂无商品' : '请先选择店铺'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  products?.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                      <td className="table-td">
                        <div>
                          <p className="font-medium text-slate-900 max-w-xs truncate">
                            {product.title || '未设置标题'}
                          </p>
                          <p className="text-xs text-slate-500 truncate max-w-xs">
                            {product.url}
                          </p>
                        </div>
                      </td>
                      <td className="table-td">
                        <span className="badge badge-slate">{getStoreName(product.storeId)}</span>
                      </td>
                      <td className="table-td font-mono">¥{product.price?.toFixed(2)}</td>
                      <td className="table-td">
                        <span className={product.stock === 0 ? 'text-danger font-medium' : ''}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="table-td">{product.imageCount}</td>
                      <td className="table-td text-slate-500">
                        {formatDateTime(product.createdAt)}
                      </td>
                      <td className="table-td text-right">
                        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium mr-3">
                          编辑
                        </button>
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                          删除
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'stores' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              className="btn btn-primary"
              onClick={() => setShowStoreModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              添加店铺
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stores?.map((store) => (
              <div key={store.id} className="card card-hover p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                      <Store className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">{store.name}</h4>
                      <span className="badge badge-info mt-1">
                        {PLATFORM_LABELS[store.platform]}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {products?.filter(p => p.storeId === store.id).length || 0} 件商品
                  </span>
                  <div className="flex space-x-1">
                    <button className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-slate-100 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {stores?.length === 0 && (
              <div className="col-span-full card p-12 text-center">
                <Store className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500">暂无店铺，点击右上角添加</p>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        title={editingTask ? '编辑任务' : '新建任务'}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              任务名称
            </label>
            <input
              type="text"
              className="input"
              placeholder="例如：每日全店巡检"
              value={taskForm.name}
              onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              选择店铺
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto scrollbar-thin">
              {stores?.map((store) => (
                <label key={store.id} className="flex items-center p-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taskForm.storeIds.includes(store.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setTaskForm({
                          ...taskForm,
                          storeIds: [...taskForm.storeIds, store.id],
                        });
                      } else {
                        setTaskForm({
                          ...taskForm,
                          storeIds: taskForm.storeIds.filter(id => id !== store.id),
                        });
                      }
                    }}
                    className="mr-2 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm">{store.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              选择规则
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto scrollbar-thin">
              {rules?.map((rule) => (
                <label key={rule.id} className="flex items-center p-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taskForm.ruleIds.includes(rule.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setTaskForm({
                          ...taskForm,
                          ruleIds: [...taskForm.ruleIds, rule.id],
                        });
                      } else {
                        setTaskForm({
                          ...taskForm,
                          ruleIds: taskForm.ruleIds.filter(id => id !== rule.id),
                        });
                      }
                    }}
                    className="mr-2 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <div>
                    <p className="text-sm font-medium">{rule.name}</p>
                    <p className="text-xs text-slate-500">
                      {RULE_CATEGORY_LABELS[rule.category]}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              执行计划
            </label>
            <div className="space-y-3">
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="scheduleType"
                    checked={taskForm.schedule.type === 'daily'}
                    onChange={() => setTaskForm({
                      ...taskForm,
                      schedule: { ...taskForm.schedule, type: 'daily' },
                    })}
                    className="mr-2 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm">每日</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="scheduleType"
                    checked={taskForm.schedule.type === 'weekly'}
                    onChange={() => setTaskForm({
                      ...taskForm,
                      schedule: { ...taskForm.schedule, type: 'weekly' },
                    })}
                    className="mr-2 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm">每周</span>
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="w-4 h-4 text-slate-400" />
                <input
                  type="time"
                  className="input w-auto"
                  value={taskForm.schedule.time}
                  onChange={(e) => setTaskForm({
                    ...taskForm,
                    schedule: { ...taskForm.schedule, time: e.target.value },
                  })}
                />
              </div>

              {taskForm.schedule.type === 'weekly' && (
                <div className="flex flex-wrap gap-2">
                  {weekDays.map((day, index) => (
                    <label key={index} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={taskForm.schedule.days?.includes(index) || false}
                        onChange={(e) => {
                          const days = taskForm.schedule.days || [];
                          if (e.target.checked) {
                            setTaskForm({
                              ...taskForm,
                              schedule: {
                                ...taskForm.schedule,
                                days: [...days, index],
                              },
                            });
                          } else {
                            setTaskForm({
                              ...taskForm,
                              schedule: {
                                ...taskForm.schedule,
                                days: days.filter(d => d !== index),
                              },
                            });
                          }
                        }}
                        className="mr-1 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm">{day}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              className="btn btn-secondary"
              onClick={() => setShowTaskModal(false)}
            >
              取消
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSaveTask}
              disabled={!taskForm.name || taskForm.storeIds.length === 0 || taskForm.ruleIds.length === 0}
            >
              {editingTask ? '保存修改' : '创建任务'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showStoreModal}
        onClose={() => setShowStoreModal(false)}
        title="添加店铺"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              店铺名称
            </label>
            <input
              type="text"
              className="input"
              placeholder="请输入店铺名称"
              value={storeForm.name}
              onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              所属平台
            </label>
            <select
              className="input"
              value={storeForm.platform}
              onChange={(e) => setStoreForm({ ...storeForm, platform: e.target.value as any })}
            >
              <option value="taobao">淘宝/天猫</option>
              <option value="jd">京东</option>
              <option value="pdd">拼多多</option>
              <option value="douyin">抖音</option>
              <option value="other">其他</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              className="btn btn-secondary"
              onClick={() => setShowStoreModal(false)}
            >
              取消
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSaveStore}
              disabled={!storeForm.name}
            >
              添加
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        title="添加商品"
        size="lg"
      >
        <div className="space-y-4">
          <div className="flex space-x-2 mb-4">
            <button
              className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
                true ? 'bg-primary-500 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              单个添加
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
                false ? 'bg-primary-500 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
              onClick={() => {}}
            >
              批量导入
            </button>
          </div>

          {true ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  所属店铺
                </label>
                <select
                  className="input"
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                >
                  <option value="">请选择店铺</option>
                  {stores?.map((store) => (
                    <option key={store.id} value={store.id}>{store.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  商品链接
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="https://..."
                  value={productForm.url}
                  onChange={(e) => setProductForm({ ...productForm, url: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    商品标题
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="可选"
                    value={productForm.title}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    价格
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="0.00"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    库存
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    主图数量
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="0"
                    value={productForm.imageCount}
                    onChange={(e) => setProductForm({ ...productForm, imageCount: e.target.value })}
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                商品链接列表（每行一个）
              </label>
              <textarea
                className="input min-h-[200px]"
                placeholder="https://...&#10;https://..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              <p className="mt-1 text-xs text-slate-500">
                支持批量粘贴商品链接，每行一个
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button
              className="btn btn-secondary"
              onClick={() => setShowProductModal(false)}
            >
              取消
            </button>
            {true ? (
              <button
                className="btn btn-primary"
                onClick={handleSaveProduct}
                disabled={!selectedStore || !productForm.url}
              >
                添加
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={handleImportProducts}
                disabled={!selectedStore || !importText.trim()}
              >
                导入
              </button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
