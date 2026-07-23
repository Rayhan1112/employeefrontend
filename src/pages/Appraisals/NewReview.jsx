import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { appraisalService, employeeService } from '../../services';
import { Card } from '../../components/common/UIComponents';
import { FiArrowLeft, FiPlus, FiTrash2, FiCheck, FiSave, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';

const NewReview = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Multi-step form state matching PDF pages 5, 6, and 7
  const [formData, setFormData] = useState({
    employee: 'Anita Verma',
    reviewer: 'R. Krishnan',
    department: 'Polymer R&D',
    cycle: 'Q3 2026',
    status: 'Draft',
    dueDate: '2026-07-23',
    progress: 10,
    goals: [
      { goal: 'Deliver Q3 process improvements', weight: 30, selfScore: 4, mgrScore: 4 },
      { goal: 'Mentor junior team members', weight: 20, selfScore: 4, mgrScore: 4 },
      { goal: 'Reduce operational downtime', weight: 30, selfScore: 4, mgrScore: 4 },
      { goal: 'Cross-functional collaboration', weight: 20, selfScore: 4, mgrScore: 4 },
    ],
    competencies: {
      goalsAchieved: 4.0,
      keyResponsibilities: 4.0,
      technicalSkills: 4.0,
      communication: 4.0,
      teamCollaboration: 4.0,
    },
    selfComments: 'Consistently met all research project deadlines and led process optimization initiative.',
    managerFeedback: 'Excellent performance and analytical capability during the current cycle.',
  });

  const { data: empData } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getAll(),
  });

  const rawEmps = empData?.data?.employees || empData?.data || [];
  const employeesList = Array.isArray(rawEmps) && rawEmps.length > 0 ? rawEmps : [];

  const submitMutation = useMutation({
    mutationFn: appraisalService.create,
    onSuccess: () => {
      toast.success('Performance review submitted successfully!');
      navigate('/appraisals');
    },
  });

  const handleGoalChange = (index, field, value) => {
    const updated = [...formData.goals];
    updated[index][field] = value;
    setFormData({ ...formData, goals: updated });
  };

  const addGoal = () => {
    setFormData({
      ...formData,
      goals: [...formData.goals, { goal: '', weight: 10, selfScore: 3, mgrScore: 3 }],
    });
  };

  const removeGoal = (index) => {
    const updated = formData.goals.filter((_, i) => i !== index);
    setFormData({ ...formData, goals: updated });
  };

  const handleCompetencyChange = (field, val) => {
    setFormData({
      ...formData,
      competencies: { ...formData.competencies, [field]: parseFloat(val) },
    });
  };

  const computedOverallRating = (
    Object.values(formData.competencies).reduce((a, b) => a + b, 0) / 5
  ).toFixed(1);

  const handleSubmit = (asDraft = false) => {
    // Select first real employee Mongo ID or fallback
    const selectedEmpObj = employeesList.find(e => (e.fullName || e.name) === formData.employee) || employeesList[0];
    const reviewerObj = employeesList[1] || selectedEmpObj;

    if (!selectedEmpObj || !selectedEmpObj._id || !selectedEmpObj._id.match(/^[0-9a-fA-F]{24}$/)) {
      toast.error('Please create or select an existing employee from MongoDB first!');
      return;
    }

    const payload = {
      employee: selectedEmpObj._id,
      reviewer: reviewerObj._id || selectedEmpObj._id,
      cycle: formData.cycle,
      dueDate: formData.dueDate,
      status: asDraft ? 'Pending' : 'In Progress',
      overallRating: parseFloat(computedOverallRating),
      comments: formData.selfComments + '\n' + formData.managerFeedback,
      goals: formData.goals.map(g => ({
        title: g.goal || 'General Goal',
        description: `Self: ${g.selfScore}, Mgr: ${g.mgrScore}`,
        weightage: g.weight || 10,
        score: g.mgrScore || 4,
      })),
      competencies: Object.entries(formData.competencies).map(([name, rating]) => ({
        name,
        rating,
      })),
    };

    submitMutation.mutate(payload);
  };

  const stepTitles = ['Basic info', 'Goals', 'Competencies', 'Comments', 'Review & submit'];

  return (
    <div className="space-y-6">
      {/* Top Header & Actions matching PDF page 5 */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/appraisals')}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <FiArrowLeft size={16} />
          <span>All reviews</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleSubmit(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs hover:bg-slate-50 transition-colors shadow-sm"
          >
            <FiSave size={14} />
            <span>Save draft</span>
          </button>
          <button
            onClick={() => handleSubmit(false)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-sm shadow-blue-500/20"
          >
            <FiSend size={14} />
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Title */}
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-slate-900">New performance review</h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            • Draft
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">Acting as S. Anand • Super Admin</p>
      </div>

      {/* Progress Stepper Bar matching PDF Page 5, 6, 7 */}
      <Card className="!p-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          {stepTitles.map((title, idx) => {
            const stepNum = idx + 1;
            const isDone = step > stepNum;
            const isCurrent = step === stepNum;

            return (
              <div key={title} className="flex items-center gap-2">
                <button
                  onClick={() => setStep(stepNum)}
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                    isDone
                      ? 'bg-emerald-500 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isDone ? <FiCheck size={14} /> : stepNum}
                </button>
                <span className={`text-xs font-semibold ${isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                  {title}
                </span>
                {idx < stepTitles.length - 1 && <span className="text-slate-300 mx-2">•</span>}
              </div>
            );
          })}
        </div>
      </Card>

      {/* STEP 1: BASIC INFO matching PDF Page 5 screenshot */}
      {step === 1 && (
        <div className="space-y-6">
          <Card title="Basic information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Employee *</label>
                <select
                  value={formData.employee}
                  onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium"
                >
                  <option value="Anita Verma">Anita Verma</option>
                  <option value="Manoj Pillai">Manoj Pillai</option>
                  <option value="Devika Rao">Devika Rao</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reviewer (manager)</label>
                <input
                  type="text"
                  readOnly
                  value={formData.reviewer}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-medium"
                >
                  <option value="Polymer R&D">Polymer R&D</option>
                  <option value="Production">Production</option>
                  <option value="Quality Control">Quality Control</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Review cycle</label>
                <input
                  type="text"
                  readOnly
                  value={formData.cycle}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-medium"
                >
                  <option value="Draft">Draft</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Due date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-medium"
                />
              </div>
            </div>
          </Card>

          {/* Cards for Training Rating & Department KPI Score matching PDF Page 5 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="Training Rating" subtitle="Pulled from completed Training Center modules for this employee.">
              <div className="space-y-2 text-xs font-medium text-slate-600">
                <div className="flex justify-between"><span>Chemical Hazard Safety</span><span className="font-bold">5.0 ★</span></div>
                <div className="flex justify-between"><span>ISO 9001 Process Control</span><span className="font-bold">4.0 ★</span></div>
                <div className="flex justify-between"><span>Lean Six Sigma</span><span className="font-bold">4.0 ★</span></div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="font-bold text-slate-400 uppercase text-[11px]">AVERAGE TRAINING SCORE</span>
                  <span className="text-xl font-extrabold text-slate-900">4.3 / 5</span>
                </div>
              </div>
            </Card>

            <Card title="Department KPI Score" subtitle="From Polymer R&D actuals configured in Departments.">
              <div className="space-y-2 text-xs font-medium text-slate-600">
                <div className="flex justify-between"><span>Yield improvement</span><span className="font-bold">92 / 95</span></div>
                <div className="flex justify-between"><span>Cycle time reduction</span><span className="font-bold">12 / 15</span></div>
                <div className="flex justify-between"><span>Defect rate</span><span className="font-bold">1.4 / 1.0</span></div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="font-bold text-slate-400 uppercase text-[11px]">WEIGHTED DEPT SCORE</span>
                  <span className="text-xl font-extrabold text-slate-900">82 / 100</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* STEP 2: GOALS matching PDF Page 6 screenshot */}
      {step === 2 && (
        <Card title="Goals & objectives" subtitle="Define weighted goals for this cycle." action={<button onClick={addGoal} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-semibold">+ Add goal</button>}>
          <div className="space-y-4">
            {formData.goals.map((g, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex-1 w-full">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Goal</label>
                  <input
                    type="text"
                    value={g.goal}
                    onChange={(e) => handleGoalChange(idx, 'goal', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Weight %</label>
                  <input
                    type="number"
                    value={g.weight}
                    onChange={(e) => handleGoalChange(idx, 'weight', parseInt(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-center"
                  />
                </div>
                <div className="w-20">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Self</label>
                  <input
                    type="number"
                    value={g.selfScore}
                    onChange={(e) => handleGoalChange(idx, 'selfScore', parseFloat(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-center"
                  />
                </div>
                <div className="w-20">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Mgr</label>
                  <input
                    type="number"
                    value={g.mgrScore}
                    onChange={(e) => handleGoalChange(idx, 'mgrScore', parseFloat(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-center"
                  />
                </div>
                <button onClick={() => removeGoal(idx)} className="p-2 text-slate-400 hover:text-rose-600 transition-colors mt-4 sm:mt-0">
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* STEP 3: COMPETENCIES SLIDERS matching PDF Page 6 screenshot */}
      {step === 3 && (
        <Card title="Competency ratings" subtitle="Validate self-ratings and provide manager rating.">
          <div className="space-y-6">
            {[
              { label: 'Goals achieved', key: 'goalsAchieved' },
              { label: 'Key responsibilities', key: 'keyResponsibilities' },
              { label: 'Technical skills', key: 'technicalSkills' },
              { label: 'Communication', key: 'communication' },
              { label: 'Team collaboration', key: 'teamCollaboration' },
            ].map((item) => (
              <div key={item.key} className="space-y-2 border-b border-slate-100 pb-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <span>{item.label}</span>
                  <span className="text-slate-500">Self: <span className="text-blue-600">4.0</span> | Manager: <span className="text-blue-600">{formData.competencies[item.key]}</span></span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="0.5"
                  value={formData.competencies[item.key]}
                  onChange={(e) => handleCompetencyChange(item.key, e.target.value)}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}

            <div className="p-4 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">COMPUTED OVERALL</p>
                <p className="text-2xl font-extrabold text-slate-900">{computedOverallRating} / 5</p>
              </div>
              <span className="text-xs text-slate-400 font-medium">Auto-calculated from competencies</span>
            </div>
          </div>
        </Card>
      )}

      {/* STEP 4: COMMENTS matching PDF Page 7 screenshot */}
      {step === 4 && (
        <Card title="Comments & feedback">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Self comments</label>
              <textarea
                rows={5}
                value={formData.selfComments}
                onChange={(e) => setFormData({ ...formData, selfComments: e.target.value })}
                className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Manager feedback</label>
              <textarea
                rows={5}
                value={formData.managerFeedback}
                onChange={(e) => setFormData({ ...formData, managerFeedback: e.target.value })}
                className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
          </div>
        </Card>
      )}

      {/* STEP 5: REVIEW & SUBMIT matching PDF Page 7 screenshot */}
      {step === 5 && (
        <Card title="Review & submit">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6 text-xs">
            <div>
              <p className="font-bold text-slate-400 uppercase text-[11px]">EMPLOYEE</p>
              <p className="font-bold text-slate-900">{formData.employee}</p>
            </div>
            <div>
              <p className="font-bold text-slate-400 uppercase text-[11px]">DEPARTMENT</p>
              <p className="font-bold text-slate-900">{formData.department}</p>
            </div>
            <div>
              <p className="font-bold text-slate-400 uppercase text-[11px]">CYCLE</p>
              <p className="font-bold text-slate-900">{formData.cycle}</p>
            </div>
            <div>
              <p className="font-bold text-slate-400 uppercase text-[11px]">OVERALL RATING</p>
              <p className="font-extrabold text-blue-600 text-base">{computedOverallRating} / 5</p>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button onClick={() => handleSubmit(true)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600">
              Save as draft
            </button>
            <button onClick={() => handleSubmit(false)} className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold shadow-sm">
              Submit review
            </button>
          </div>
        </Card>
      )}

      {/* Wizard Navigation Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <button
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
          className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 disabled:opacity-40"
        >
          ← Previous
        </button>

        <span className="text-xs text-slate-400 font-semibold">Step {step} of 5</span>

        {step < 5 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={() => handleSubmit(false)}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm"
          >
            Submit Final Review
          </button>
        )}
      </div>
    </div>
  );
};

export default NewReview;
