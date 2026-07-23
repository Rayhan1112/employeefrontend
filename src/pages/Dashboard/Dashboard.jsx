import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services';
import { Card, Badge, Skeleton } from '../../components/common/UIComponents';
import {
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiFileText,
  FiTrendingUp,
  FiDownload
} from 'react-icons/fi';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';

const Dashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboardMetrics'],
    queryFn: dashboardService.getMetrics,
  });

  const metrics = data?.data || {};

  // Mock charts fallback matching exact PDF layout if API gives basic statistics
  const departmentReviewActivity = metrics.departmentReviewActivity || [
    { name: 'Polymer R&D', reviews: 45 },
    { name: 'Production', reviews: 68 },
    { name: 'Quality Control', reviews: 32 },
    { name: 'Supply Chain', reviews: 38 },
    { name: 'Maintenance', reviews: 24 },
    { name: 'HR & Admin', reviews: 18 },
  ];

  const ratingDistribution = metrics.ratingDistribution || [
    { name: 'Outstanding (5)', value: 18, color: '#2563EB' },
    { name: 'Exceeds (4)', value: 42, color: '#3B82F6' },
    { name: 'Meets (3)', value: 28, color: '#60A5FA' },
    { name: 'Below (2)', value: 8, color: '#F59E0B' },
    { name: 'Unsat (1)', value: 4, color: '#EF4444' },
  ];

  const performanceTrend = metrics.performanceTrend || [
    { month: 'Jan', rating: 3.6 },
    { month: 'Feb', rating: 3.8 },
    { month: 'Mar', rating: 4.1 },
    { month: 'Apr', rating: 4.0 },
    { month: 'May', rating: 4.3 },
    { month: 'Jun', rating: 4.5 },
  ];

  const pendingApprovals = [
    { id: 'RV-2401', employee: 'Anita Verma', dept: 'Polymer R&D', status: 'Under Review', progress: 80, due: '2026-05-22' },
    { id: 'RV-2402', employee: 'Manoj Pillai', dept: 'Production', status: 'Approved', progress: 100, due: '2026-05-18' },
    { id: 'RV-2403', employee: 'Devika Rao', dept: 'Quality Control', status: 'Draft', progress: 35, due: '2026-05-30' },
    { id: 'RV-2404', employee: 'Arjun Mehta', dept: 'Supply Chain', status: 'Rework Requested', progress: 60, due: '2026-05-25' },
    { id: 'RV-2405', employee: 'Sneha Kulkarni', dept: 'Maintenance', status: 'Submitted', progress: 100, due: '2026-05-20' },
  ];

  const recentActivity = [
    { user: 'Anita Verma', action: 'submitted self-review', status: 'Submitted', time: '2m ago', avatar: 'AV' },
    { user: 'R. Krishnan', action: 'approved review for Manoj P.', status: 'Approved', time: '18m ago', avatar: 'RK' },
    { user: 'S. Pillai', action: 'requested rework on Q2 review', status: 'Rework Requested', time: '1h ago', avatar: 'SP' },
    { user: 'HR Admin', action: 'started Q3 cycle for Production', status: 'Under Review', time: '3h ago', avatar: 'HA' },
    { user: 'Devika Rao', action: 'saved draft', status: 'Draft', time: '5h ago', avatar: 'DR' },
  ];

  const headCountDept = [
    { name: 'Polymer R&D', headCount: 48, avgCtc: 9.5 },
    { name: 'Production', headCount: 92, avgCtc: 6.2 },
    { name: 'Quality Control', headCount: 36, avgCtc: 7.8 },
    { name: 'Supply Chain', headCount: 41, avgCtc: 8.4 },
    { name: 'Maintenance', headCount: 29, avgCtc: 5.6 },
    { name: 'HR & Admin', headCount: 18, avgCtc: 7.0 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner Actions */}
      <div className="flex items-center justify-end gap-3">
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl text-sm hover:bg-slate-50 transition-colors shadow-sm">
          <FiDownload size={16} />
          <span>Export report</span>
        </button>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm shadow-blue-500/20">
          Start new cycle
        </button>
      </div>

      {/* Top 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">TOTAL EMPLOYEES</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{isLoading ? <Skeleton className="h-8 w-16" /> : (metrics.totalEmployees ?? 482)}</h3>
            <span className="inline-block text-xs font-semibold text-emerald-600 mt-1">↗ +12 this month</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
            <FiUsers />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">ACTIVE REVIEWS</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{isLoading ? <Skeleton className="h-8 w-16" /> : (metrics.pendingReviews ?? 137)}</h3>
            <span className="inline-block text-xs font-semibold text-emerald-600 mt-1">↗ +15% vs last cycle</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl">
            <FiClock />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">PENDING APPROVALS</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{isLoading ? <Skeleton className="h-8 w-16" /> : (metrics.pendingReviews ?? 24)}</h3>
            <span className="inline-block text-xs font-semibold text-amber-600 mt-1">↗ Live MongoDB count</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl">
            <FiFileText />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">COMPLETED REVIEWS</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{isLoading ? <Skeleton className="h-8 w-16" /> : (metrics.completedReviews ?? 311)}</h3>
            <span className="inline-block text-xs font-semibold text-emerald-600 mt-1">↗ Live MongoDB count</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
            <FiCheckCircle />
          </div>
        </Card>
      </div>

      {/* Row 1 Charts: Department Review Activity & Rating Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Department review activity" subtitle="Reviews completed and avg rating per department" action={<span className="text-xs font-semibold text-slate-400">Q3 2026</span>} className="lg:col-span-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentReviewActivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="reviews" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Rating distribution" subtitle="All employees, current cycle">
          <div className="h-64 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={ratingDistribution} innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value">
                  {ratingDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600 font-medium">
            {ratingDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span className="truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 2 Charts: Performance Trend & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Performance trend" subtitle="Average rating vs target" action={<span className="text-xs font-semibold text-emerald-600">↗ +0.4 YoY</span>} className="lg:col-span-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis domain={[1, 5]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                <Line type="monotone" dataKey="rating" stroke="#2563EB" strokeWidth={3} dot={{ r: 4, fill: '#2563EB' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Recent activity" subtitle="Last 24 hours">
          <div className="space-y-4">
            {recentActivity.map((act, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 font-bold text-slate-700 flex items-center justify-center text-xs shrink-0 mt-0.5">
                  {act.avatar}
                </div>
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-slate-800">
                    {act.user} <span className="font-normal text-slate-500">{act.action}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge status={act.status} />
                    <span className="text-[11px] text-slate-400">{act.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 3: Pending Approvals Table */}
      <Card title="Pending approvals" subtitle="Reviews awaiting action" action={<button className="text-xs font-bold text-blue-600 hover:underline">View all →</button>}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-y border-slate-200">
              <tr>
                <th className="py-3 px-4">REVIEW</th>
                <th className="py-3 px-4">EMPLOYEE</th>
                <th className="py-3 px-4">DEPARTMENT</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4">PROGRESS</th>
                <th className="py-3 px-4">DUE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {pendingApprovals.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-blue-600">{row.id}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.employee}</td>
                  <td className="py-3 px-4 text-slate-500">{row.dept}</td>
                  <td className="py-3 px-4"><Badge status={row.status} /></td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: `${row.progress}%` }}></div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-600">{row.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-500">{row.due}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Row 4: Department Overview & Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Department Overview" subtitle="Headcount, salary & package distribution across departments.">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">TOTAL DEPTS</p>
              <p className="text-xl font-bold text-slate-900">6</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">TOTAL HEADCOUNT</p>
              <p className="text-xl font-bold text-slate-900">264</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">MONTH PAYOUT</p>
              <p className="text-xl font-bold text-slate-900">₹2.06Cr</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">AVERAGE CTC</p>
              <p className="text-xl font-bold text-slate-900">₹9.3L</p>
            </div>
          </div>

          <h4 className="text-xs font-bold text-slate-700 uppercase mb-3">Headcount & Avg CTC by Department</h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={headCountDept} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="headCount" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Package & Salary Distribution" subtitle="Top 5 departments by Salary cost">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={headCountDept} margin={{ top: 10, right: 10, left: 30, bottom: 0 }}>
                <XAxis type="number" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="avgCtc" fill="#3B82F6" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
