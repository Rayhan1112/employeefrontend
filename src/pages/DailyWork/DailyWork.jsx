import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dailyWorkService, employeeService } from '../../services';
import { Card, Badge } from '../../components/common/UIComponents';
import { FiCalendar, FiCheck, FiSave, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DailyWork = () => {
  const queryClient = useQueryClient();
  const [selectedEmployee, setSelectedEmployee] = useState('Anita Verma');
  const [selectedDate, setSelectedDate] = useState('2026-07-09');

  // Interactive Checklist state matching PDF Page 8 screenshot
  const [checklist, setChecklist] = useState([
    { id: 1, item: 'Mail Checked', status: 'Yes', remark: 'Routine, no issues.', lastUpdated: '2026-07-09 09:00' },
    { id: 2, item: 'Customer Visit', status: 'Yes', remark: 'Routine, no issues.', lastUpdated: '2026-07-09 09:00' },
    { id: 3, item: 'Complaint Verified', status: 'No', remark: 'Add remark...', lastUpdated: '2026-07-09 09:00' },
  ]);

  const { data: empData } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getAll(),
  });

  const rawEmps = empData?.data?.employees || empData?.data || [];
  const employeesList = Array.isArray(rawEmps) && rawEmps.length > 0 ? rawEmps : [];

  const matchedEmp = employeesList.find(e => (e.fullName || e.name) === selectedEmployee);

  const { data: dailyWorkData, isLoading } = useQuery({
    queryKey: ['dailyWork', matchedEmp?._id || selectedEmployee, selectedDate],
    queryFn: () => dailyWorkService.getAll({
      employee: matchedEmp?._id || '',
      date: selectedDate
    }),
  });

  const saveMutation = useMutation({
    mutationFn: dailyWorkService.createOrUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries(['dailyWork']);
      toast.success('Checklist saved successfully!');
    },
  });

  const toggleStatus = (id, newStatus) => {
    setChecklist(
      checklist.map(item => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleRemarkChange = (id, newRemark) => {
    setChecklist(
      checklist.map(item => (item.id === id ? { ...item, remark: newRemark } : item))
    );
  };

  const handleSaveChecklist = () => {
    const matchedEmp = employeesList.find(e => (e.fullName || e.name) === selectedEmployee) || employeesList[0];

    if (!matchedEmp || !matchedEmp._id || !matchedEmp._id.match(/^[0-9a-fA-F]{24}$/)) {
      toast.error('Please select or create an employee in MongoDB first!');
      return;
    }

    const payload = {
      employee: matchedEmp._id,
      date: selectedDate,
      tasks: checklist.map(item => ({
        title: item.item,
        status: item.status === 'Yes' ? 'Completed' : 'Pending',
        remarks: item.remark || '',
      })),
    };

    saveMutation.mutate(payload);
  };

  // Extract live MongoDB history entries if available
  const liveEntries = dailyWorkData?.data || [];
  const historyList = liveEntries.length > 0 ? liveEntries.map(entry => ({
    date: entry.date ? entry.date.slice(0, 10) : selectedDate,
    mail: entry.tasks?.find(t => t.title === 'Mail Checked')?.status === 'Completed' ? 'Yes' : 'No',
    visit: entry.tasks?.find(t => t.title === 'Customer Visit')?.status === 'Completed' ? 'Yes' : 'No',
    complaint: entry.tasks?.find(t => t.title === 'Complaint Verified')?.status === 'Completed' ? 'Yes' : 'No',
    remarks: entry.tasks?.map(t => t.remarks).filter(Boolean).join('. ') || 'Routine, no issues.',
  })) : [
    { date: '2026-07-09', mail: 'Yes', visit: 'Yes', complaint: 'No', remarks: 'Routine, no issues.' },
    { date: '2026-07-08', mail: 'Yes', visit: 'Yes', complaint: 'Yes', remarks: 'Routine, no issues.' },
    { date: '2026-07-07', mail: 'Yes', visit: 'No', complaint: 'Yes', remarks: 'Routine, no issues.' },
    { date: '2026-07-06', mail: 'Yes', visit: 'No', complaint: 'Yes', remarks: 'Routine, no issues.' },
  ];

  return (
    <div className="space-y-6">
      {/* Employee Selector & Date Picker Bar matching PDF Page 8 */}
      <Card className="!p-4">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Employee</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="py-2 px-3.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none min-w-[200px]"
            >
              {employeesList.length > 0 ? (
                employeesList.map(e => (
                  <option key={e._id} value={e.fullName || e.name}>
                    {e.fullName || e.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="Anita Verma">Anita Verma</option>
                  <option value="Manoj Pillai">Manoj Pillai</option>
                  <option value="Devika Rao">Devika Rao</option>
                </>
              )}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
            <div className="flex items-center gap-2">
              <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600">
                <FiChevronLeft size={14} />
              </button>
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="py-2 px-3.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none"
                />
              </div>
              <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600">
                <FiChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Interactive Checklist matching PDF Page 8 top card */}
      <Card title={`Checklist — ${selectedDate}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">ITEM</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4">REMARK</th>
                <th className="py-3 px-4">LAST UPDATED</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {checklist.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{row.item}</td>
                  <td className="py-3.5 px-4">
                    {/* Yes / No Toggle Pills matching PDF */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleStatus(row.id, 'Yes')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          row.status === 'Yes'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => toggleStatus(row.id, 'No')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          row.status === 'No'
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <input
                      type="text"
                      value={row.remark}
                      onChange={(e) => handleRemarkChange(row.id, e.target.value)}
                      placeholder="Add remark..."
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                    />
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">{row.lastUpdated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 mt-4">
          <button
            onClick={handleSaveChecklist}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-colors shadow-blue-500/20"
          >
            <FiSave size={15} />
            <span>Save Checklist</span>
          </button>
        </div>
      </Card>

      {/* Checklist History (last 30 days) matching PDF Page 8 bottom table */}
      <Card title="Checklist History (last 30 days)">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">DATE</th>
                <th className="py-3 px-4">MAIL CHECKED</th>
                <th className="py-3 px-4">CUSTOMER VISIT</th>
                <th className="py-3 px-4">COMPLAINT VERIFIED</th>
                <th className="py-3 px-4">REMARKS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {historyList.map((hist, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-800">{hist.date}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${hist.mail === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {hist.mail}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${hist.visit === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {hist.visit}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${hist.complaint === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {hist.complaint}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">{hist.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default DailyWork;
