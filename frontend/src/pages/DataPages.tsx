import React from 'react';
import { GenericDataGrid } from '../components/GenericDataGrid';
import type { ColumnDef } from '../components/GenericDataGrid';

export const LeadsPage: React.FC = () => {
  const columns: ColumnDef[] = [
    { key: 'buyer_name', label: 'Buyer Name', type: 'text', editable: true },
    { key: 'buyer_contact', label: 'Contact', type: 'text', editable: true },
    { key: 'source', label: 'Source', type: 'select', editable: true, options: ['Website', 'Call', 'Email', 'Referral'] },
    { key: 'campaign', label: 'Campaign', type: 'text', editable: true },
    { key: 'date_generated', label: 'Date Generated', type: 'date', editable: false },
    { key: 'converted', label: 'Converted', type: 'boolean', editable: true }
  ];
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border-l-4 border-indigo-500 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <span>🛡️ BuyLeads Lead Management System</span>
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage buyer inquiries and transactional connections.</p>
        </div>
        <div className="flex gap-4">
           <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-semibold flex items-center">✨ Priority PDF Quotation Sharing Enabled</span>
           <span className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-xs font-semibold flex items-center">🟢 Seller Online Status Sync Active</span>
        </div>
      </div>
      <GenericDataGrid title="BuyLeads / Business Inquiries" endpoint="/api/leads" columns={columns} />
      
      {/* Visual Dummy Section for IndianMART specific BuyLeads Transaction history overlay */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
        <h3 className="text-md font-bold text-gray-700 dark:text-white mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">BuyLeads Transaction History</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">Transaction history logs will appear here once a seller interacts with your premium BuyLeads.</p>
      </div>
    </div>
  );
};

export const SuppliersPage: React.FC = () => {
  const columns: ColumnDef[] = [
    { key: 'company_name', label: 'Company Name', type: 'text', editable: true },
    { key: 'region', label: 'Region', type: 'select', editable: true, options: ['North', 'South', 'East', 'West', 'Central'] },
    { key: 'status', label: 'Status', type: 'select', editable: true, options: ['active', 'inactive', 'churned'] },
    { key: 'rating', label: 'Rating (1-5)', type: 'number', editable: true },
    { key: 'complaints', label: 'Complaints', type: 'number', editable: false },
    { key: 'registration_date', label: 'Registration Date', type: 'date', editable: false }
  ];
  return <GenericDataGrid title="Sellers List" endpoint="/api/suppliers" columns={columns} />;
};

export const SubscriptionsPage: React.FC = () => {
  const columns: ColumnDef[] = [
    { key: 'supplier_id', label: 'Supplier ID', type: 'number', editable: true },
    { key: 'plan_type', label: 'Plan Type', type: 'select', editable: true, options: ['Basic', 'Premium', 'Enterprise'] },
    { key: 'amount', label: 'Amount', type: 'currency', editable: true },
    { key: 'start_date', label: 'Start Date', type: 'date', editable: true },
    { key: 'end_date', label: 'End Date', type: 'date', editable: true },
    { key: 'sales_rep_id', label: 'Sales Rep ID', type: 'number', editable: true }
  ];
  return <GenericDataGrid title="Subscription Plans" endpoint="/api/subscriptions" columns={columns} />;
};

export const ExpensesPage: React.FC = () => {
  const columns: ColumnDef[] = [
    { key: 'category', label: 'Category', type: 'select', editable: true, options: ['Marketing', 'Infrastructure', 'Salaries', 'Miscellaneous'] },
    { key: 'amount', label: 'Amount', type: 'currency', editable: true },
    { key: 'date', label: 'Date', type: 'date', editable: true },
    { key: 'description', label: 'Description', type: 'text', editable: true }
  ];
  return <GenericDataGrid title="Expenses" endpoint="/api/expenses" columns={columns} />;
};

// Even though we have a fancy Communications page, having the default Ticket page helps ensure all routes exist as they were.
export const StandardTicketsPage: React.FC = () => {
  const columns: ColumnDef[] = [
    { key: 'supplier_id', label: 'Supplier ID', type: 'number', editable: true },
    { key: 'buyer_name', label: 'Buyer Name', type: 'text', editable: true },
    { key: 'issue_category', label: 'Category', type: 'text', editable: true },
    { key: 'description', label: 'Description', type: 'text', editable: true },
    { key: 'priority', label: 'Priority', type: 'select', editable: true, options: ['low', 'medium', 'high', 'urgent'] },
    { key: 'status', label: 'Status', type: 'select', editable: true, options: ['open', 'pending', 'resolved', 'closed'] }
  ];
  // Re-use the data structure of communications/tickets since /api/tickets does not exist generically for viewing anymore (or wait, it does! /api/tickets)
  // Let's use /api/communications/tickets which is the new robust endpoint.
  return <GenericDataGrid title="Support Requests & Complaints Center" endpoint="/api/communications/tickets" columns={columns} allowAdd={false} allowDelete={false} />;
};


