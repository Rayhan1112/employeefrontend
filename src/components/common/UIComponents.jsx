import React from 'react';

export const Card = ({ children, className = '', title, subtitle, action }) => (
  <div className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm ${className}`}>
    {(title || subtitle || action) && (
      <div className="flex items-center justify-between mb-5">
        <div>
          {title && <h3 className="text-base font-bold text-slate-900">{title}</h3>}
          {subtitle && <p className="text-xs text-slate-500 font-medium mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
    )}
    {children}
  </div>
);

export const Badge = ({ status = 'Active', text }) => {
  const getColors = (st) => {
    switch (st?.toLowerCase()) {
      case 'active':
      case 'approved':
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dot-emerald-500';
      case 'pending':
      case 'under review':
      case 'under approval':
        return 'bg-amber-50 text-amber-700 border-amber-200 dot-amber-500';
      case 'on leave':
      case 'draft':
      case 'rework requested':
        return 'bg-amber-50/70 text-amber-800 border-amber-300 dot-amber-600';
      case 'inactive':
      case 'rejected':
      case 'unsatisfactory':
        return 'bg-rose-50 text-rose-700 border-rose-200 dot-rose-500';
      case 'submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200 dot-blue-500';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200 dot-slate-400';
    }
  };

  const colorClass = getColors(status);

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colorClass.split(' ').slice(0, 3).join(' ')}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status?.toLowerCase().includes('active') || status?.toLowerCase().includes('approved') || status?.toLowerCase().includes('completed') ? 'bg-emerald-500' :
        status?.toLowerCase().includes('draft') || status?.toLowerCase().includes('rework') || status?.toLowerCase().includes('under') || status?.toLowerCase().includes('pending') ? 'bg-amber-500' :
        status?.toLowerCase().includes('submitted') ? 'bg-blue-500' : 'bg-slate-400'
      }`}></span>
      {text || status}
    </span>
  );
};

export const Skeleton = ({ className = 'h-6 w-full' }) => (
  <div className={`animate-pulse bg-slate-200/70 rounded-xl ${className}`}></div>
);

export const EmptyState = ({ title = 'No Data Found', description = 'There are no records to display at this time.', onAction, actionText }) => (
  <div className="py-12 px-4 text-center bg-white rounded-2xl border border-slate-200">
    <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
      !
    </div>
    <h3 className="text-base font-bold text-slate-800 mb-1">{title}</h3>
    <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">{description}</p>
    {onAction && actionText && (
      <button
        onClick={onAction}
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition-colors shadow-sm"
      >
        {actionText}
      </button>
    )}
  </div>
);

export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden transition-all transform scale-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
