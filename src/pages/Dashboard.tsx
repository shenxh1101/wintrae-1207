import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Clock,
  ClipboardList,
  Package,
  Play,
  Plus,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useStore } from '../store';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#1e3a5f', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    dashboardStats,
    tasks,
    loading,
    fetchDashboardStats,
    fetchTasks,
    runTask,
  } = useStore();

  useEffect(() => {
    fetchDashboardStats();
    fetchTasks();
  }, [fetchDashboardStats, fetchTasks]);

  const handleRunTask = async (taskId: string) => {
    await runTask(taskId);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const getSeverityBadge = (count: number) => {
    if (count >= 10) return 'badge-danger';
    if (count >= 5) return 'badge-warning';
    return 'badge-success';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">数据概览</h2>
          <p className="mt-1 text-sm text-slate-500">
            实时监控商品巡检状态，快速定位异常问题
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/tasks')}
        >
          <Plus className="w-4 h-4 mr-2" />
          新建任务
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="异常总数"
          value={dashboardStats?.totalExceptions || 0}
          icon={AlertTriangle}
          color="red"
          trend={{ value: 12, isPositive: false }}
        />
        <StatCard
          title="待处理异常"
          value={dashboardStats?.pendingExceptions || 0}
          icon={Clock}
          color="amber"
          trend={{ value: 8, isPositive: false }}
        />
        <StatCard
          title="今日巡检"
          value={dashboardStats?.todayExecutions || 0}
          icon={ClipboardList}
          color="green"
          trend={{ value: 15, isPositive: true }}
        />
        <StatCard
          title="商品总数"
          value={dashboardStats?.totalProducts || 0}
          icon={Package}
          color="blue"
          trend={{ value: 5, isPositive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">异常趋势</h3>
          {loading.dashboardStats ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-pulse text-slate-400">加载中...</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dashboardStats?.exceptionTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  stroke="#64748b"
                  fontSize={12}
                />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${value} 条`, '异常数量']}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#1e3a5f"
                  strokeWidth={2.5}
                  dot={{ fill: '#1e3a5f', r: 4 }}
                  activeDot={{ r: 6, fill: '#1e3a5f' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">异常类型分布</h3>
          {loading.dashboardStats ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-pulse text-slate-400">加载中...</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={dashboardStats?.exceptionByType || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="count"
                >
                  {dashboardStats?.exceptionByType?.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  fontSize={12}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">店铺异常排名</h3>
          {loading.dashboardStats ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-pulse text-slate-400">加载中...</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={dashboardStats?.storeExceptionRank || []}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis
                  dataKey="storeName"
                  type="category"
                  stroke="#64748b"
                  fontSize={12}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`${value} 条`, '异常数量']}
                />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">快捷操作</h3>
            <button
              className="text-sm text-primary-500 hover:text-primary-600 font-medium"
              onClick={() => navigate('/tasks')}
            >
              查看全部
            </button>
          </div>
          {loading.tasks ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-pulse text-slate-400">加载中...</div>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks?.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {task.name}
                    </p>
                    <div className="flex items-center mt-1 space-x-3">
                      <span className={`badge ${task.enabled ? 'badge-success' : 'badge-slate'}`}>
                        {task.enabled ? '已启用' : '已停用'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {task.ruleIds.length} 条规则
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm !px-3 !py-1.5"
                    onClick={() => handleRunTask(task.id)}
                  >
                    <Play className="w-3.5 h-3.5 mr-1" />
                    执行
                  </button>
                </div>
              ))}
              {tasks?.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  暂无任务，点击上方按钮创建
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
