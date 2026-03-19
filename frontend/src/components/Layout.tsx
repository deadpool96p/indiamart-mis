import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sidebar } from './Sidebar';
import { Menu, Moon, Sun } from 'lucide-react';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="bg-gray-50 flex flex-col min-h-screen transition-colors duration-200 dark:bg-[#1a202c]">
      <nav className="bg-white shadow-md sticky top-0 z-50 transition-colors duration-200 dark:bg-[#2d3748]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <button className="lg:hidden mr-3" onClick={() => setMobileMenuOpen(true)}>
                  <Menu className="w-6 h-6 dark:text-white" />
                </button>
                <div className="flex-shrink-0 flex items-center pr-6 cursor-pointer transform hover:scale-105 transition-transform duration-200" onClick={() => navigate('/')}>
                  <div className="flex items-center justify-center bg-white rounded-full p-1 mr-3 shadow-sm border border-gray-100">
                      <img src="/static/images/logo.png" alt="IndiaMART Logo" className="w-9 h-9 object-contain" />
                  </div>
                  <span className="font-bold text-xl tracking-tight hidden sm:block bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">IndiaMART MIS</span>
                </div>
              </div>
                <div className="flex items-center space-x-4">
                    <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                        {darkMode ? <Sun className="w-5 h-5 text-gray-300" /> : <Moon className="w-5 h-5 text-gray-600" />}
                    </button>
                    {user && (
                      <>
                        <div className="hidden md:flex flex-col text-right text-sm text-gray-600 dark:text-gray-300 mr-2">
                           <div className="font-semibold">{user.full_name || user.username}</div>
                           <div className="text-xs uppercase">{user.role}</div>
                        </div>
                        <img src={user.profile_image ? `/static/images/${user.profile_image}` : "/static/images/logo.png"} alt="Avatar" className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-600 object-contain p-1 bg-white" />
                        <Link to="/profile" className="hidden sm:block px-3 py-2 bg-indigo-500 text-white rounded-lg text-sm font-medium hover:bg-indigo-600">Profile</Link>
                        {user.role === 'admin' && (
                          <Link to="/users" className="hidden sm:block px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600">Users</Link>
                        )}
                        <Link to="/settings" className="hidden sm:block px-3 py-2 bg-gray-500 text-white rounded-lg text-sm font-medium hover:bg-gray-600">Settings</Link>
                        <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600">Logout</button>
                      </>
                    )}
                </div>
            </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={mobileMenuOpen} close={() => setMobileMenuOpen(false)} />
        {mobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8" id="mainContent">
           <Outlet />
        </main>
      </div>
    </div>
  );
};
