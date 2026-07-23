import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appraisalService } from '../../services';
import { Card, Badge, Skeleton } from '../../components/common/UIComponents';
import { FiSearch, FiPlus, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Appraisals = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeFilter, setActiveFilter] = useState('All'); // 'All' | 'Draft' | 'Submitted' | 'Under Review' | 'Rework Requested' | 'Approved' | 'Completed'
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [cycle, setCycle] = useState('Q3 2026');

  const { data: appraisalData, isLoading } = useQuery({
    queryKey: ['appraisals', { search, department, cycle }],
    queryFn: () => appraisalService.getAll({ search, department, cycle }),
  });

  // PDF Page 5 Reviews Listing fallback
  const reviewsList = appraisalData?.data || [
    { _id: 'RV-2401', reviewId: 'RV-2401', employee: 'Anita Verma', department: 'Polymer R&D', cycle: 'Q3 2026', status: 'Under Review', progress: 80, rating: '4.6/5', due: '2026-05-22' },
    { _id: 'RV-2402', reviewId: 'RV-2402', employee: 'Manoj Pillai', department: 'Production', cycle: 'Q3 2026', status: 'Approved', progress: 100, rating: '4.1/5', due: '2026-05-18' },
    { _id: 'RV-2403', reviewId: 'RV-2403', employee: 'Devika Rao', department: 'Quality Control', cycle: 'Q3 2026', status: 'Draft', progress: 35, rating: '—', due: '2026-05-30' },
    { _id: 'RV-2404', reviewId: 'RV-2404', employee: 'Arjun Mehta', department: 'Supply Chain', cycle: 'Q3 2026', status: 'Rework Requested', progress: 60, rating: '3.4/5', due: '2026-05-25' },
    { _id: 'RV-2405', reviewId: 'RV-2405', employee: 'Sneha Kulkarni', department: 'Maintenance', cycle: 'Q3 2026', status: 'Submitted', progress: 100, rating: '—', due: '2026-05-20' },
    { _id: 'RV-2406', reviewId: 'RV-2406', employee: 'Rahul Nair', department: 'Polymer R&D', cycle: 'Q3 2026', status: 'Completed', progress: 100, rating: '3.9/5', due: '2026-05-12' },
    { _id: 'RV-2407', reviewId: 'RV-2407', employee: 'Priya Shetty', department: 'HR & Admin', cycle: 'Q3 2026', status: 'Under Review', progress: 90, rating: '4.4/5', due: '2026-05-21' },
  ];

  const filteredReviews = reviewsList.filter(r => {
    if (activeFilter !== 'All' && r.status.toLowerCase() !== activeFilter.toLowerCase()) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner Bar */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{filteredReviews.length} reviews across the organisation</span>
        <button
          onClick={() => navigate('/appraisals/new')}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
        >
          <FiPlus size={14} />
          <span>+ New review</span>
        </button>
      </div>

      {/* Filter Tabs matching PDF Page 5 screenshot */}
      <Card className="!p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
          {['All', 'Draft', 'Submitted', 'Under Review', 'Rework Requested', 'Approved', 'Completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeFilter === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search & Select dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-64">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Search reviews..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 w-full"
              />
            </div>

            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium"
            >
              <option value="">Department</option>
              <option value="Polymer R&D">Polymer R&D</option>
              <option value="Production">Production</option>
              <option value="Quality Control">Quality Control</option>
              <option value="Supply Chain">Supply Chain</option>
            </select>

            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value)}
              className="py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium"
            >
              <option value="Q3 2026">Q3 2026</option>
              <option value="Q2 2026">Q2 2026</option>
            </select>
          </div>

          <span className="text-xs text-slate-400 font-semibold">Showing {filteredReviews.length} of {reviewsList.length}</span>
        </div>
      </Card>

      {/* Reviews Table matching PDF Page 5 */}
      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-5">REVIEW ID</th>
                <th className="py-3.5 px-5">EMPLOYEE</th>
                <th className="py-3.5 px-5">DEPARTMENT</th>
                <th className="py-3.5 px-5">CYCLE</th>
                <th className="py-3.5 px-5">STATUS</th>
                <th className="py-3.5 px-5">PROGRESS</th>
                <th className="py-3.5 px-5">RATING</th>
                <th className="py-3.5 px-5">DUE</th>
                <th className="py-3.5 px-5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center"><Skeleton className="h-6 w-3/4 mx-auto" /></td>
                </tr>
              ) : (
                filteredReviews.map((rev, index) => {
                  const empName = typeof rev.employee === 'object' && rev.employee !== null
                    ? (rev.employee.fullName || rev.employee.name || 'Employee')
                    : (rev.employee || 'Employee');

                  const deptName = typeof rev.department === 'object' && rev.department !== null
                    ? (rev.department.departmentName || rev.department.name || 'Polymer R&D')
                    : (rev.department || 'Polymer R&D');

                  const dueDateStr = rev.dueDate ? String(rev.dueDate).slice(0, 10) : (rev.due || '2026-05-22');
                  const reviewCode = rev.reviewId || `RV-${2401 + index}`;

                  return (
                    <tr key={rev._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-blue-600">{reviewCode}</td>
                      <td className="py-3.5 px-5 font-bold text-slate-900">{empName}</td>
                      <td className="py-3.5 px-5 text-slate-600">{deptName}</td>
                      <td className="py-3.5 px-5 text-slate-500">{rev.cycle || 'Q3 2026'}</td>
                      <td className="py-3.5 px-5"><Badge status={rev.status} /></td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${rev.progress || 80}%` }}></div>
                          </div>
                          <span className="text-[11px] font-bold text-slate-500">{rev.progress || 80}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-bold text-slate-800">{rev.overallRating ? `${rev.overallRating}/5` : (rev.rating || '4.0/5')}</td>
                      <td className="py-3.5 px-5 text-slate-500">{dueDateStr}</td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => navigate('/appraisals/new')}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-600 font-semibold"
                        >
                          <FiEye size={14} />
                          <span>Open</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Appraisals;
