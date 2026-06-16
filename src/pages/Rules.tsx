import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  Type,
  Image,
  DollarSign,
  Clock,
  Package,
  LayoutGrid,
  Store,
  Settings2,
} from 'lucide-react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import Switch from '../components/Switch';
import {
  RULE_CATEGORY_LABELS,
  RULE_CATEGORY_COLORS,
  RULE_SEVERITY_LABELS,
} from '../../shared/types';
import type { Rule } from '../../shared/types';

const categoryIcons = {
  title: Type,
  images: Image,
  price: DollarSign,
  time: Clock,
  stock: Package,
  detail: LayoutGrid,
};

export default function Rules() {
  const { rules, stores, loading, fetchRules, fetchStores, addRule, updateRule, toggleRule, deleteRule } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const [form, setForm] = useState({
    name: '',
    category: 'title' as Rule['category'],
    description: '',
    params: {
      keywords: [] as string[],
      minImages: 5,
      minPrice: 0,
      maxPrice: 9999,
      activityStart: '',
      activityEnd: '',
      minStock: 10,
      maxStock: 9999,
      requiredModules: [] as string[],
    },
    storeIds: [] as string[],
    severity: 'medium' as Rule['severity'],
  });

  const [keywordInput, setKeywordInput] = useState('');
  const [moduleInput, setModuleInput] = useState('');

  const categories = [
    { key: 'all', label: '全部' },
    { key: 'title', label: '标题检测' },
    { key: 'images', label: '主图检测' },
    { key: 'price', label: '价格检测' },
    { key: 'time', label: '活动检测' },
    { key: 'stock', label: '库存检测' },
    { key: 'detail', label: '详情检测' },
  ];

  useEffect(() => {
    fetchRules();
    fetchStores();
  }, [fetchRules, fetchStores]);

  const filteredRules = activeCategory === 'all'
    ? rules
    : rules?.filter(r => r.category === activeCategory);

  const handleSave = async () => {
    const ruleData = {
      ...form,
      enabled: true,
    };

    if (editingRule) {
      await updateRule(editingRule.id, ruleData);
    } else {
      await addRule(ruleData);
    }
    setShowModal(false);
    resetForm();
  };

  const resetForm = () => {
    setForm({
      name: '',
      category: 'title',
      description: '',
      params: {
        keywords: [],
        minImages: 5,
        minPrice: 0,
        maxPrice: 9999,
        activityStart: '',
        activityEnd: '',
        minStock: 10,
        maxStock: 9999,
        requiredModules: [],
      },
      storeIds: [],
      severity: 'medium',
    });
    setKeywordInput('');
    setModuleInput('');
    setEditingRule(null);
  };

  const handleEdit = (rule: Rule) => {
    setEditingRule(rule);
    setForm({
      name: rule.name,
      category: rule.category,
      description: rule.description,
      params: rule.params as any,
      storeIds: rule.storeIds,
      severity: rule.severity,
    });
    setShowModal(true);
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !form.params.keywords.includes(keywordInput.trim())) {
      setForm({
        ...form,
        params: {
          ...form.params,
          keywords: [...form.params.keywords, keywordInput.trim()],
        },
      });
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setForm({
      ...form,
      params: {
        ...form.params,
        keywords: form.params.keywords.filter(k => k !== keyword),
      },
    });
  };

  const addModule = () => {
    if (moduleInput.trim() && !form.params.requiredModules.includes(moduleInput.trim())) {
      setForm({
        ...form,
        params: {
          ...form.params,
          requiredModules: [...form.params.requiredModules, moduleInput.trim()],
        },
      });
      setModuleInput('');
    }
  };

  const removeModule = (module: string) => {
    setForm({
      ...form,
      params: {
        ...form.params,
        requiredModules: form.params.requiredModules.filter(m => m !== module),
      },
    });
  };

  const renderParamsForm = () => {
    switch (form.category) {
      case 'title':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              必填关键词
            </label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                className="input flex-1"
                placeholder="输入关键词后回车"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
              />
              <button className="btn btn-primary" onClick={addKeyword}>添加</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.params.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center px-2.5 py-1 bg-primary-50 text-primary-700 rounded-md text-sm"
                >
                  {kw}
                  <button
                    className="ml-1.5 text-primary-400 hover:text-primary-600"
                    onClick={() => removeKeyword(kw)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        );

      case 'images':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              最少主图数量
            </label>
            <input
              type="number"
              className="input"
              min="0"
              value={form.params.minImages}
              onChange={(e) => setForm({
                ...form,
                params: { ...form.params, minImages: parseInt(e.target.value) || 0 },
              })}
            />
          </div>
        );

      case 'price':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                最低价格
              </label>
              <input
                type="number"
                className="input"
                min="0"
                step="0.01"
                value={form.params.minPrice}
                onChange={(e) => setForm({
                  ...form,
                  params: { ...form.params, minPrice: parseFloat(e.target.value) || 0 },
                })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                最高价格
              </label>
              <input
                type="number"
                className="input"
                min="0"
                step="0.01"
                value={form.params.maxPrice}
                onChange={(e) => setForm({
                  ...form,
                  params: { ...form.params, maxPrice: parseFloat(e.target.value) || 0 },
                })}
              />
            </div>
          </div>
        );

      case 'time':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                活动开始时间
              </label>
              <input
                type="datetime-local"
                className="input"
                value={form.params.activityStart}
                onChange={(e) => setForm({
                  ...form,
                  params: { ...form.params, activityStart: e.target.value },
                })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                活动结束时间
              </label>
              <input
                type="datetime-local"
                className="input"
                value={form.params.activityEnd}
                onChange={(e) => setForm({
                  ...form,
                  params: { ...form.params, activityEnd: e.target.value },
                })}
              />
            </div>
          </div>
        );

      case 'stock':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                最低库存预警
              </label>
              <input
                type="number"
                className="input"
                min="0"
                value={form.params.minStock}
                onChange={(e) => setForm({
                  ...form,
                  params: { ...form.params, minStock: parseInt(e.target.value) || 0 },
                })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                最高库存预警
              </label>
              <input
                type="number"
                className="input"
                min="0"
                value={form.params.maxStock}
                onChange={(e) => setForm({
                  ...form,
                  params: { ...form.params, maxStock: parseInt(e.target.value) || 0 },
                })}
              />
            </div>
          </div>
        );

      case 'detail':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              详情页必填模块
            </label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                className="input flex-1"
                placeholder="例如：品牌介绍、售后保障等"
                value={moduleInput}
                onChange={(e) => setModuleInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addModule())}
              />
              <button className="btn btn-primary" onClick={addModule}>添加</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.params.requiredModules.map((mod) => (
                <span
                  key={mod}
                  className="inline-flex items-center px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md text-sm"
                >
                  {mod}
                  <button
                    className="ml-1.5 text-emerald-400 hover:text-emerald-600"
                    onClick={() => removeModule(mod)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getStoreNames = (storeIds: string[]) => {
    if (storeIds.length === 0) return '未关联店铺';
    const names = storeIds.map(id => stores.find(s => s.id === id)?.name).filter(Boolean);
    if (names.length <= 2) return names.join('、');
    return `${names.slice(0, 2).join('、')} 等${names.length}个`;
  };

  const getRuleDescription = (rule: Rule) => {
    switch (rule.category) {
      case 'title':
        return `检查标题是否包含关键词: ${rule.params.keywords.join(', ')}`;
      case 'images':
        return `主图数量少于 ${rule.params.minImages} 张时告警`;
      case 'price':
        return `价格超出 ¥${rule.params.minPrice} - ¥${rule.params.maxPrice} 区间时告警`;
      case 'time':
        if (rule.params.activityStart && rule.params.activityEnd) {
          const start = new Date(rule.params.activityStart);
          const end = new Date(rule.params.activityEnd);
          return `活动时间: ${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
        }
        return '活动时间检测';
      case 'stock':
        return `库存低于 ${rule.params.minStock} 或高于 ${rule.params.maxStock} 时告警`;
      case 'detail':
        return `检查详情页是否包含模块: ${rule.params.requiredModules.join(', ')}`;
      default:
        return rule.description;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">规则库</h2>
          <p className="mt-1 text-sm text-slate-500">
            管理商品巡检规则，为不同店铺配置不同检测标准
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          新建规则
        </button>
      </div>

      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg w-fit overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-all ${
              activeCategory === cat.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat.label}
            {cat.key !== 'all' && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-slate-200 rounded text-xs">
                {rules?.filter(r => r.category === cat.key).length || 0}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading.rules ? (
          <div className="col-span-full card p-12 text-center">
            <div className="animate-pulse text-slate-400">加载中...</div>
          </div>
        ) : filteredRules?.length === 0 ? (
          <div className="col-span-full card p-12 text-center">
            <Settings2 className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500">暂无规则，点击右上角创建新规则</p>
          </div>
        ) : (
          filteredRules?.map((rule) => {
            const Icon = categoryIcons[rule.category];
            return (
              <div key={rule.id} className="card card-hover p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-lg ${RULE_CATEGORY_COLORS[rule.category].bg}`}>
                      <Icon className={`w-5 h-5 ${RULE_CATEGORY_COLORS[rule.category].text}`} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">{rule.name}</h4>
                      <div className="flex items-center mt-1 space-x-2">
                        <span className={`badge ${RULE_CATEGORY_COLORS[rule.category].badge}`}>
                          {RULE_CATEGORY_LABELS[rule.category]}
                        </span>
                        <span className={`badge ${
                          rule.severity === 'critical' ? 'badge-danger' :
                          rule.severity === 'high' ? 'badge-warning' :
                          rule.severity === 'medium' ? 'badge-info' : 'badge-slate'
                        }`}>
                          {RULE_SEVERITY_LABELS[rule.severity]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-600">{getRuleDescription(rule)}</p>
                  <div className="flex items-center text-sm text-slate-500">
                    <Store className="w-4 h-4 mr-2 text-slate-400" />
                    <span>{getStoreNames(rule.storeIds)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className={`text-xs ${rule.enabled ? 'text-success' : 'text-slate-400'}`}>
                    {rule.enabled ? '运行中' : '已停用'}
                  </span>
                  <div className="flex items-center space-x-1">
                    <Switch
                      checked={rule.enabled}
                      onChange={() => toggleRule(rule.id)}
                    />
                    <button
                      className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-slate-100 rounded transition-colors"
                      onClick={() => handleEdit(rule)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded transition-colors"
                      onClick={() => deleteRule(rule.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingRule ? '编辑规则' : '新建规则'}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                规则名称
              </label>
              <input
                type="text"
                className="input"
                placeholder="例如：标题关键词检测"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                检测类型
              </label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as any })}
              >
                <option value="title">标题检测</option>
                <option value="images">主图检测</option>
                <option value="price">价格检测</option>
                <option value="time">活动时间检测</option>
                <option value="stock">库存检测</option>
                <option value="detail">详情页模块检测</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              严重程度
            </label>
            <div className="flex space-x-4">
              {(['critical', 'high', 'medium', 'low'] as const).map((sev) => (
                <label key={sev} className="flex items-center">
                  <input
                    type="radio"
                    checked={form.severity === sev}
                    onChange={() => setForm({ ...form, severity: sev })}
                    className="mr-2 text-primary-600 focus:ring-primary-500"
                  />
                  <span className={`text-sm ${
                    sev === 'critical' ? 'text-red-600' :
                    sev === 'high' ? 'text-amber-600' :
                    sev === 'medium' ? 'text-blue-600' : 'text-slate-600'
                  }`}>
                    {RULE_SEVERITY_LABELS[sev]}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              规则描述
            </label>
            <textarea
              className="input min-h-[60px]"
              placeholder="简要描述此规则的作用"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {renderParamsForm()}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              适用店铺
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto scrollbar-thin">
              {stores?.map((store) => (
                <label key={store.id} className="flex items-center p-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.storeIds.includes(store.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setForm({
                          ...form,
                          storeIds: [...form.storeIds, store.id],
                        });
                      } else {
                        setForm({
                          ...form,
                          storeIds: form.storeIds.filter(id => id !== store.id),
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

          <div className="flex justify-end space-x-3 pt-4">
            <button
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
            >
              取消
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!form.name}
            >
              {editingRule ? '保存修改' : '创建规则'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
