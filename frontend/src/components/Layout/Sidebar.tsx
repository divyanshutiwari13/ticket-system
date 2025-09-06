import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Monitor,
  Ticket,
  Users,
  FileText,
  Settings,
  LogOut,
  BarChart3,
  Package,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard' },
    { icon: Monitor, label: 'Assets', path: '/assets' },
    { icon: Ticket, label: 'Tickets', path: '/tickets' },
    { icon: Package, label: 'Requests', path: '/requests' },
    ...(user?.role === 'ADMIN' ? [
      { icon: Users, label: 'Users', path: '/users' },
      { icon: FileText, label: 'Reports', path: '/reports' },
    ] : []),
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <div className="bg-gray-900 text-white w-64 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold">IT Asset Management</h1>
        <p className="text-gray-400 text-sm mt-1">{user?.name}</p>
        <span className="inline-block px-2 py-1 bg-primary-600 text-xs rounded-full mt-2">
          {user?.role}
        </span>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;