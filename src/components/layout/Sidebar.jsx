import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiFolder,
  FiCheckSquare,
  FiFileText,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: FiGrid },
    { name: 'Employees', path: '/employees', icon: FiUsers },
    { name: 'Departments', path: '/departments', icon: FiFolder },
    { name: 'Appraisals', path: '/appraisals', icon: FiCheckSquare },
    { name: 'Daily Work', path: '/daily-work', icon: FiFileText },
  ];

  return (
    <aside
      className={`fixed left-0 top-0 bottom-0 bg-[#0F172A] text-slate-300 z-40 transition-all duration-300 flex flex-col justify-between ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Logo & App Title */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md shrink-0">
              P
            </div>
            {!collapsed && (
              <span className="font-semibold text-white tracking-wide text-lg whitespace-nowrap">
                Polymer HR
              </span>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <FiChevronRight size={18} /> : <FiChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200 font-medium text-sm group ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md font-semibold'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={20} className="shrink-0 transition-transform group-hover:scale-110" />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile / Logout */}
      <div className="p-3 border-t border-slate-800">
        {!collapsed && user && (
          <div className="px-3 py-2 mb-2 rounded-lg bg-slate-800/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 font-semibold flex items-center justify-center text-xs">
              {user.name ? user.name.slice(0, 2).toUpperCase() : 'EX'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user.name || 'Admin User'}</p>
              <p className="text-[11px] text-slate-400 capitalize">{user.role || 'Super Admin'}</p>
            </div>
          </div>
        )}

        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors font-medium text-sm ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Logout"
        >
          <FiLogOut size={20} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
