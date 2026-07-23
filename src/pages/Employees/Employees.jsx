import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeService, departmentService } from '../../services';
import { Card, Badge, Modal, EmptyState, Skeleton } from '../../components/common/UIComponents';
import { FiSearch, FiFilter, FiDownload, FiPlus, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Employees = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [status, setStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: 'Polymer R&D',
    designation: 'Senior Polymer Scientist',
    manager: 'R. Krishnan',
    joiningDate: '2019-04-12',
    dob: '1992-08-15',
    status: 'Active',
    rating: 4.6,
  });

  const { data: empData, isLoading } = useQuery({
    queryKey: ['employees', { search, department, designation, status }],
    queryFn: () => employeeService.getAll({ search, department, status }),
  });

  const { data: deptData } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: employeeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast.success('Employee created successfully');
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => employeeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast.success('Employee updated successfully');
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: employeeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast.success('Employee deleted successfully');
    },
  });

  const rawList = empData?.data?.employees || empData?.data || [];
  const employeesList = Array.isArray(rawList) && rawList.length > 0 ? rawList : [
    { _id: 'PX-1042', employeeId: 'PX-1042', fullName: 'Anita Verma', name: 'Anita Verma', email: 'px-1042@polymerx.com', department: 'Polymer R&D', designation: 'Senior Polymer Scientist', manager: 'R. Krishnan', status: 'Active', joiningDate: '2019-04-12', rating: 4.6 },
    { _id: 'PX-1108', employeeId: 'PX-1108', fullName: 'Manoj Pillai', name: 'Manoj Pillai', email: 'px-1108@polymerx.com', department: 'Production', designation: 'Line Supervisor', manager: 'S. Pillai', status: 'Active', joiningDate: '2017-09-03', rating: 4.1 },
    { _id: 'PX-1177', employeeId: 'PX-1177', fullName: 'Devika Rao', name: 'Devika Rao', email: 'px-1177@polymerx.com', department: 'Quality Control', designation: 'QC Analyst', manager: 'Neha Bhatt', status: 'Active', joiningDate: '2021-01-22', rating: 3.9 },
    { _id: 'PX-1203', employeeId: 'PX-1203', fullName: 'Arjun Mehta', name: 'Arjun Mehta', email: 'px-1203@polymerx.com', department: 'Supply Chain', designation: 'Procurement Lead', manager: 'L. Iyer', status: 'On Leave', joiningDate: '2018-06-18', rating: 4.0 },
    { _id: 'PX-1244', employeeId: 'PX-1244', fullName: 'Sneha Kulkarni', name: 'Sneha Kulkarni', email: 'px-1244@polymerx.com', department: 'Maintenance', designation: 'Reliability Engineer', manager: 'Vikas D.', status: 'Active', joiningDate: '2020-11-09', rating: 4.3 },
    { _id: 'PX-1280', employeeId: 'PX-1280', fullName: 'Rahul Nair', name: 'Rahul Nair', email: 'px-1280@polymerx.com', department: 'Polymer R&D', designation: 'Process Chemist', manager: 'R. Krishnan', status: 'Active', joiningDate: '2022-03-15', rating: 3.7 },
    { _id: 'PX-1311', employeeId: 'PX-1311', fullName: 'Priya Shetty', name: 'Priya Shetty', email: 'px-1311@polymerx.com', department: 'HR & Admin', designation: 'HR Business Partner', manager: 'HR Admin', status: 'Active', joiningDate: '2016-08-01', rating: 4.4 },
    { _id: 'PX-1342', employeeId: 'PX-1342', fullName: 'Vivek Sharma', name: 'Vivek Sharma', email: 'px-1342@polymerx.com', department: 'Production', designation: 'Extrusion Operator', manager: 'S. Pillai', status: 'Inactive', joiningDate: '2015-02-27', rating: 3.5 },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    const rawDepts = deptData?.data || [];
    const deptsList = Array.isArray(rawDepts) ? rawDepts : [];
    const matchedDept = deptsList.find(d => (d.departmentName || d.name) === formData.department);

    const payload = {
      fullName: formData.fullName,
      email: formData.email || `emp_${Date.now()}@polymerx.com`,
      designation: formData.designation,
      joiningDate: formData.joiningDate || '2026-07-09',
      status: formData.status || 'Active',
      rating: Number(formData.rating) || 4.0,
      phone: formData.phone || '+91 9800000000',
    };

    if (matchedDept && matchedDept._id && matchedDept._id.match(/^[0-9a-fA-F]{24}$/)) {
      payload.department = matchedDept._id;
    }

    if (editingEmployee) {
      updateMutation.mutate({ id: editingEmployee._id, data: payload });
    } else {
      const nextNum = 1000 + employeesList.length + 1;
      createMutation.mutate({
        ...payload,
        employeeId: `PX-${nextNum}`,
      });
    }
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      department: 'Polymer R&D',
      designation: 'Senior Polymer Scientist',
      manager: 'R. Krishnan',
      joiningDate: '2026-07-09',
      dob: '1995-01-01',
      status: 'Active',
      rating: 4.0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      fullName: emp.name || emp.fullName,
      email: emp.email,
      phone: emp.phone || '+91 98xxxxxx00',
      department: emp.department || 'Polymer R&D',
      designation: emp.designation || 'Senior Scientist',
      manager: emp.manager || 'R. Krishnan',
      joiningDate: emp.joiningDate ? emp.joiningDate.slice(0, 10) : '2026-07-09',
      dob: emp.dob ? emp.dob.slice(0, 10) : '1995-01-01',
      status: emp.status || 'Active',
      rating: emp.rating || 4.0,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Filter Bar & Actions matching PDF page 1 */}
      <Card className="!p-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full"
              />
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none"
              >
                <option value="">Department</option>
                <option value="Polymer R&D">Polymer R&D</option>
                <option value="Production">Production</option>
                <option value="Quality Control">Quality Control</option>
                <option value="Supply Chain">Supply Chain</option>
                <option value="Maintenance">Maintenance</option>
                <option value="HR & Admin">HR & Admin</option>
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none"
              >
                <option value="">Status</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            <span className="text-xs font-semibold text-slate-400">Showing {employeesList.length} of {employeesList.length}</span>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                <FiDownload size={14} />
                <span>Export</span>
              </button>
              <button
                onClick={openAddModal}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors shadow-blue-500/20"
              >
                <FiPlus size={14} />
                <span>+ Add employee</span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Employee Table matching PDF page 1 screenshot */}
      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-5">EMPLOYEE ID</th>
                <th className="py-3.5 px-5">NAME</th>
                <th className="py-3.5 px-5">DEPARTMENT</th>
                <th className="py-3.5 px-5">DESIGNATION</th>
                <th className="py-3.5 px-5">MANAGER</th>
                <th className="py-3.5 px-5">STATUS</th>
                <th className="py-3.5 px-5">JOINED</th>
                <th className="py-3.5 px-5">RATING</th>
                <th className="py-3.5 px-5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center"><Skeleton className="h-6 w-3/4 mx-auto" /></td>
                </tr>
              ) : employeesList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">No employees found</td>
                </tr>
              ) : (
                employeesList.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-500">{emp.employeeId || emp._id}</td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs shrink-0">
                          {(emp.name || emp.fullName || 'E').split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">{emp.name || emp.fullName}</p>
                          <p className="text-[11px] text-slate-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-700">{emp.department}</td>
                    <td className="py-3.5 px-5 text-slate-600">{emp.designation}</td>
                    <td className="py-3.5 px-5 text-slate-600">{emp.manager || 'R. Krishnan'}</td>
                    <td className="py-3.5 px-5"><Badge status={emp.status} /></td>
                    <td className="py-3.5 px-5 text-slate-500">{emp.joiningDate ? emp.joiningDate.slice(0, 10) : '2021-01-01'}</td>
                    <td className="py-3.5 px-5 font-bold text-slate-800">{emp.rating ? `${emp.rating}/5` : '4.0/5'}</td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400">
                        <button onClick={() => openEditModal(emp)} className="p-1 hover:text-blue-600 transition-colors" title="Edit">
                          <FiEdit2 size={15} />
                        </button>
                        <button onClick={() => deleteMutation.mutate(emp._id)} className="p-1 hover:text-rose-600 transition-colors" title="Delete">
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

      {/* Add / Edit Employee Modal matching PDF Page 1 screenshot */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEmployee ? "Edit employee" : "Add employee"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <p className="text-xs text-slate-400 mb-2">Fields marked with * are required.</p>
          
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full name *</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. Anita Verma"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
              <input
                type="text"
                required
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Manager</label>
              <input
                type="text"
                value={formData.manager}
                onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              >
                <option value="Polymer R&D">Polymer R&D</option>
                <option value="Production">Production</option>
                <option value="Quality Control">Quality Control</option>
                <option value="Supply Chain">Supply Chain</option>
                <option value="Maintenance">Maintenance</option>
                <option value="HR & Admin">HR & Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Joining Date</label>
              <input
                type="date"
                value={formData.joiningDate}
                onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98xxxxxx00"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Rating (out of 5)</label>
              <input
                type="number"
                step="0.1"
                max="5"
                min="1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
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

export default Employees;
