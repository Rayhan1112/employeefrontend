import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { departmentService } from '../../services';
import { Card, Modal, Skeleton } from '../../components/common/UIComponents';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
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
  Legend
} from 'recharts';

const Departments = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'dashboard'
  const [selectedDept, setSelectedDept] = useState('Polymer R&D');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    hod: 'R. Krishnan',
    budget: 12000000,
    description: '',
  });

  const { data: deptData, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: departmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success('Department added');
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => departmentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success('Department updated');
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: departmentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success('Department deleted');
    },
  });

  const rawDeptList = deptData?.data || [];
  const departmentsList = Array.isArray(rawDeptList) && rawDeptList.length > 0 ? rawDeptList : [
    { _id: 'DPT-01', deptId: 'DPT-01', name: 'Polymer R&D', departmentName: 'Polymer R&D', hod: 'R. Krishnan', employees: 48, budget: '₹120.0L' },
    { _id: 'DPT-02', deptId: 'DPT-02', name: 'Production', departmentName: 'Production', hod: 'S. Pillai', employees: 92, budget: '₹185.0L' },
    { _id: 'DPT-03', deptId: 'DPT-03', name: 'Quality Control', departmentName: 'Quality Control', hod: 'Neha Bhatt', employees: 36, budget: '₹72.0L' },
    { _id: 'DPT-04', deptId: 'DPT-04', name: 'Supply Chain', departmentName: 'Supply Chain', hod: 'L. Iyer', employees: 41, budget: '₹91.0L' },
    { _id: 'DPT-05', deptId: 'DPT-05', name: 'Maintenance', departmentName: 'Maintenance', hod: 'Vikas D.', employees: 29, budget: '₹54.0L' },
    { _id: 'DPT-06', deptId: 'DPT-06', name: 'HR & Admin', departmentName: 'HR & Admin', hod: 'Priya Shetty', employees: 18, budget: '₹32.0L' },
  ];

  // PDF Page 4 Department Dashboard mock charts data
  const salaryVsBudget = [
    { month: 'Jan', Salary: 450000, Sales: 600000, Budget: 750000 },
    { month: 'Feb', Salary: 480000, Sales: 650000, Budget: 750000 },
    { month: 'Mar', Salary: 510000, Sales: 720000, Budget: 750000 },
    { month: 'Apr', Salary: 500000, Sales: 680000, Budget: 750000 },
    { month: 'May', Salary: 530000, Sales: 780000, Budget: 750000 },
    { month: 'Jun', Salary: 550000, Sales: 810000, Budget: 750000 },
  ];

  const designationAvgCtc = [
    { designation: 'Engineer', ctc: 600000 },
    { designation: 'Senior Engineer', ctc: 1200000 },
    { designation: 'Lead', ctc: 1800000 },
    { designation: 'Manager', ctc: 2400000 },
    { designation: 'HOD', ctc: 3600000 },
  ];

  const designationHeadcount = [
    { name: 'Engineer', value: 20, color: '#F59E0B' },
    { name: 'Senior Engineer', value: 15, color: '#10B981' },
    { name: 'Lead', value: 8, color: '#A855F7' },
    { name: 'Manager', value: 4, color: '#EC4899' },
    { name: 'HOD', value: 1, color: '#EAB308' },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      departmentName: formData.name,
      hod: formData.hod,
      budget: Number(formData.budget) || 0,
      description: formData.description || '',
    };
    if (editingDept) {
      updateMutation.mutate({ id: editingDept._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Tabs matching PDF Page 2 & 4 */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'list'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Department List
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Department Dashboard
          </button>
        </div>

        {activeTab === 'list' && (
          <button
            onClick={() => {
              setEditingDept(null);
              setFormData({ name: '', hod: 'R. Krishnan', budget: 12000000, description: '' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            <FiPlus size={14} />
            <span>+ Add Department</span>
          </button>
        )}
      </div>

      {activeTab === 'list' ? (
        /* Department List Table matching PDF Page 2 screenshot */
        <Card className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-5">ID</th>
                  <th className="py-3.5 px-5">NAME</th>
                  <th className="py-3.5 px-5">HOD</th>
                  <th className="py-3.5 px-5">EMPLOYEES</th>
                  <th className="py-3.5 px-5">BUDGET</th>
                  <th className="py-3.5 px-5 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center"><Skeleton className="h-6 w-3/4 mx-auto" /></td>
                  </tr>
                ) : (
                  departmentsList.map((dept, index) => (
                    <tr key={dept._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-slate-500">{dept.deptId || `DPT-0${index + 1}`}</td>
                      <td className="py-3.5 px-5 font-bold text-slate-900">{dept.departmentName || dept.name}</td>
                      <td className="py-3.5 px-5 text-slate-700">{dept.hod || 'R. Krishnan'}</td>
                      <td className="py-3.5 px-5 text-slate-600">{dept.employees || 48}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900">{dept.budget}</td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-2 text-slate-400">
                          <button
                            onClick={() => {
                              setEditingDept(dept);
                              setFormData({ name: dept.name, hod: dept.hod || 'R. Krishnan', budget: 12000000, description: '' });
                              setIsModalOpen(true);
                            }}
                            className="p-1 hover:text-blue-600 transition-colors"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button onClick={() => deleteMutation.mutate(dept._id)} className="p-1 hover:text-rose-600 transition-colors">
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Department Dashboard matching PDF Page 4 screenshot */
        <div className="space-y-6">
          {/* Department Selector */}
          <Card className="!p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase">Select Department</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="py-2 px-4 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none"
              >
                {departmentsList.map(d => (
                  <option key={d._id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <span className="text-xs text-slate-500 font-semibold">HOD: <span className="text-slate-900 font-bold">R. Krishnan</span></span>
          </Card>

          {/* Top 4 Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card>
              <p className="text-[11px] font-bold text-slate-400 uppercase">TOTAL EMPLOYEES</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">48</h3>
            </Card>
            <Card>
              <p className="text-[11px] font-bold text-slate-400 uppercase">TOTAL SALARY COST</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">₹45.0L</h3>
            </Card>
            <Card>
              <p className="text-[11px] font-bold text-slate-400 uppercase">BUDGET UTILIZED</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">38%</h3>
            </Card>
            <Card>
              <p className="text-[11px] font-bold text-slate-400 uppercase">OPEN POSITIONS</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">4</h3>
            </Card>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Salary vs Sales vs Budget">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salaryVsBudget} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                    <Bar dataKey="Salary" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Sales" fill="#F97316" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Budget" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Designation-wise Avg CTC">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={designationAvgCtc} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <XAxis dataKey="designation" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                    <Bar dataKey="ctc" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Charts Row 2: Designation Headcount Pie */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Designation Headcount">
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={designationHeadcount} innerRadius={50} outerRadius={80} dataKey="value">
                      {designationHeadcount.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Department KPIs" action={<button className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold">+ Add KPI</button>}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-bold uppercase border-b">
                    <tr>
                      <th className="p-2">Name</th>
                      <th className="p-2">Target</th>
                      <th className="p-2">Actual</th>
                      <th className="p-2">Achv %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    <tr>
                      <td className="p-2 font-bold">Yield improvement</td>
                      <td className="p-2">95</td>
                      <td className="p-2">92</td>
                      <td className="p-2 font-bold text-emerald-600">97%</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold">Cycle time reduction</td>
                      <td className="p-2">15</td>
                      <td className="p-2">12</td>
                      <td className="p-2 font-bold text-amber-600">80%</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold">Defect rate</td>
                      <td className="p-2">1</td>
                      <td className="p-2">1.4</td>
                      <td className="p-2 font-bold text-emerald-600">140%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Add / Edit Department Modal matching PDF Page 2 */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDept ? "Edit Department" : "Add Department"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Department Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Polymer R&D"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">HOD</label>
              <select
                value={formData.hod}
                onChange={(e) => setFormData({ ...formData, hod: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              >
                <option value="R. Krishnan">R. Krishnan</option>
                <option value="S. Pillai">S. Pillai</option>
                <option value="Neha Bhatt">Neha Bhatt</option>
                <option value="L. Iyer">L. Iyer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Budget (₹)</label>
              <input
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Departments;
