import React from 'react';
import { useLocation } from 'react-router-dom';
import { FiBell, FiSearch, FiChevronRight, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Header = ({ collapsed }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Route title helper
  const getPageDetails = (path) => {
    if (path.startsWith('/dashboard')) {
      return { title: 'Admin Dashboard', subtitle: 'Q3 2026 review cycle • 14 days remaining • Cycle owner: HR Admin' };
    }
    if (path.startsWith('/employees')) {
      return { title: 'Employees', subtitle: '8 employees • 6 departments • 38 managers' };
    }
    if (path.startsWith('/departments')) {
      return { title: 'Departments', subtitle: 'Master data, budgets, KPIs and HOD ratings.' };
    }
    if (path.startsWith('/appraisals/new')) {
      return { title: 'New Performance Review', subtitle: 'Acting as S. Anand • Super Admin' };
    }
    if (path.startsWith('/appraisals')) {
      return { title: 'Reviews', subtitle: '7 reviews across the organisation' };
    }
    if (path.startsWith('/daily-work')) {
      return { title: 'Daily Work', subtitle: 'Track daily activities and remarks per employee.' };
    }
    return { title: 'Enterprise Portal', subtitle: 'HR Management & Appraisal System' };
  };

  const page = getPageDetails(location.pathname);
  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <header
      className={`fixed top-0 right-0 bg-white border-b border-slate-200 z-30 transition-all duration-300 ${
        collapsed ? 'left-20' : 'left-64'
      }`}
    >
      <div className="h-20 px-8 flex items-center justify-between">
        {/* Page Title & Subtitle */}
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mb-0.5">
            <span>Home</span>
            {pathSegments.map((segment, idx) => (
              <React.Fragment key={idx}>
                <FiChevronRight size={12} />
                <span className="capitalize text-slate-600 font-semibold">{segment}</span>
              </React.Fragment>
            ))}
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{page.title}</h1>
        </div>

        {/* Action icons & Profile badge */}
        <div className="flex items-center gap-5">
          {/* Quick Search */}
          <div className="relative hidden md:block">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search..."
              className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-56 transition-all"
            />
          </div>

          {/* Notifications */}
          <button className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors border border-slate-200">
            <FiBell size={18} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white"></span>
          </button>

          {/* User profile dropdown avatar */}
          <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm ring-2 ring-blue-100">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'SA'}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-sm font-semibold text-slate-800 leading-tight">{user?.name || 'S. Anand'}</p>
              <p className="text-xs text-slate-500 font-medium">{user?.role || 'Super Admin'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
