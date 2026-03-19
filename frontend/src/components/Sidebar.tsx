import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { group: 'Performance Dashboards', items: [
    { name: '📊 Home', path: '/' },
    { name: '⚡ Operational', path: '/operational' },
    { name: '📈 Tactical', path: '/tactical' },
    { name: '🎯 Strategic', path: '/strategic' },
  ]},
  { group: 'Functional', items: [
    { name: '💰 Sales', path: '/sales' },
    { name: '📢 Marketing', path: '/marketing' },
    { name: '🏭 Suppliers', path: '/supplier' },
    { name: '🎧 Support', path: '/support' },
    { name: '💵 Financial', path: '/financial' },
    { name: '⚙️ Operations', path: '/operations' },
  ]},
  { group: 'Analytics', items: [
    { name: '📊 Supplier Insights', path: '/analytics/supplier' },
    { name: '📈 Buyer Behavior', path: '/analytics/buyer' },
    { name: '💰 Revenue Assurance', path: '/analytics/revenue' },
    { name: '🔮 DSS Forecast', path: '/dss' },
    { name: '👔 Executive (EIS)', path: '/eis' },
  ]},
  { group: 'Manage Data', items: [
    { name: '📋 BuyLeads', path: '/leads' },
    { name: '🏢 Sellers', path: '/suppliers-list' },
    { name: '📜 Subscription Plans', path: '/subscriptions' },
    { name: '🎫 Tickets', path: '/tickets' },
    { name: '💳 Expenses', path: '/expenses' },
  ]},
  { group: 'New Features', items: [
    { name: '📅 Calendar', path: '/calendar' },
    { name: '💬 Support Center', path: '/communications' },
    { name: 'ℹ️ About', path: '/about' },
  ]}
];

export const Sidebar: React.FC<{ isOpen: boolean; close: () => void }> = ({ isOpen, close }) => {
  return (
    <aside className={`fixed inset-y-0 left-0 bg-white dark:bg-black shadow-lg z-40 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto lg:w-64 min-h-screen overflow-y-auto w-64`}>
      <div className="p-4">
        {navItems.map((group, idx) => (
          <div key={idx} className="mb-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2 dark:text-gray-300">
              {group.group}
            </h3>
            {group.items.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={close}
                className={({ isActive }) => `block px-3 py-2 rounded-lg font-medium transition-all duration-200 ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-gray-700 dark:text-indigo-300' : 'text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700'}`}
              >
                {item.name}
              </NavLink>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
};
