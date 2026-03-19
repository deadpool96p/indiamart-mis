import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';

export interface ColumnDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'date' | 'select' | 'currency';
  options?: string[]; // For select format
  editable: boolean;
  required?: boolean;
}

interface GenericDataGridProps {
  title: string;
  endpoint: string; // e.g. /api/leads
  columns: ColumnDef[];
  allowAdd?: boolean;
  allowEdit?: boolean;
  allowDelete?: boolean;
  adminOnly?: boolean;
}

export const GenericDataGrid: React.FC<GenericDataGridProps> = ({ title, endpoint, columns, allowAdd=true, allowEdit=true, allowDelete=true, adminOnly=false }) => {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isEditing, setIsEditing] = useState<number | 'new' | null>(null);
  const [editFormData, setEditFormData] = useState<any>({});

  const hasPerms = user && (user.role === 'admin' || (!adminOnly && user.role === 'manager'));

  useEffect(() => {
    fetchData();
  }, [endpoint]);

  const fetchData = async () => {
    try {
      const res = await fetch(endpoint);
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (row: any) => {
    setIsEditing(row.id);
    setEditFormData({ ...row });
  };

  const handleAddClick = () => {
    setIsEditing('new');
    setEditFormData({});
  };

  const cancelEdit = () => {
    setIsEditing(null);
    setEditFormData({});
  };

  const handleSave = async (id: number | 'new') => {
    try {
      const url = id === 'new' ? endpoint : `${endpoint}/${id}`;
      const method = id === 'new' ? 'POST' : 'PUT';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      
      if (res.ok) {
        await fetchData();
        cancelEdit();
      } else {
        alert("Operation failed");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const downloadCSV = () => {
    if (!data || data.length === 0) return;
    const header = ['ID', ...columns.map(c => c.label)].join(',');
    const rows = data.map(row => {
      const rowData = [row.id, ...columns.map(c => {
        let val = row[c.key];
        if (val === null || val === undefined) val = '';
        val = String(val).replace(/"/g, '""');
        return `"${val}"`;
      })];
      return rowData.join(',');
    });
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${title.replace(/\s+/g, '_').toLowerCase()}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderCellData = (row: any, col: ColumnDef) => {
    const val = row[col.key];
    if (col.type === 'boolean') return val ? '✅ Yes' : '❌ No';
    if (col.type === 'currency') return formatCurrency(Number(val));
    if (col.type === 'date') return new Date(val).toLocaleDateString();
    return val;
  };

  const renderInput = (col: ColumnDef) => {
    if (col.type === 'boolean') {
      return (
        <select value={editFormData[col.key] ? 'true' : 'false'} onChange={e => setEditFormData({...editFormData, [col.key]: e.target.value === 'true'})} className="border p-1 w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white rounded">
          <option value="false">No</option>
          <option value="true">Yes</option>
        </select>
      );
    }
    if (col.type === 'select' && col.options) {
      return (
        <select value={editFormData[col.key] || ''} onChange={e => setEditFormData({...editFormData, [col.key]: e.target.value})} className="border p-1 w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white rounded">
          <option value="">Select...</option>
          {col.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    }
    return (
      <input type={col.type === 'date' ? 'date' : (col.type === 'number' || col.type === 'currency' ? 'number' : 'text')}
             value={editFormData[col.key] || ''}
             onChange={e => setEditFormData({...editFormData, [col.key]: col.type === 'number' || col.type === 'currency' ? Number(e.target.value) : e.target.value})}
             className="border p-1 w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white rounded" />
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg fade-in">
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 rounded-t-lg">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
        <div className="flex gap-2">
          {data.length > 0 && !loading && (
            <button onClick={downloadCSV} className="bg-white hover:bg-gray-50 text-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg text-sm font-medium transition inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 shadow-sm">
              <span>⬇ Export CSV</span>
            </button>
          )}
          {hasPerms && allowAdd && isEditing !== 'new' && (
            <button onClick={handleAddClick} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition inline-flex items-center gap-2">
              <span>+ Add New</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto w-full max-w-[100vw]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">ID</th>
              {columns.map(col => (
                <th key={col.key} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase shrink-0 min-w-[120px]">{col.label}</th>
              ))}
              {hasPerms && (allowEdit || allowDelete) && <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase text-right w-[150px]">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {isEditing === 'new' && (
              <tr className="bg-indigo-50/50 dark:bg-indigo-900/20">
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 font-medium">Auto</td>
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3 align-top min-w-[150px]">
                    {col.editable ? renderInput(col) : <span className="text-gray-400 dark:text-gray-500 text-sm">N/A</span>}
                  </td>
                ))}
                <td className="px-4 py-3 text-right space-x-2 align-top w-[150px]">
                  <button onClick={() => handleSave('new')} className="text-green-600 dark:text-green-400 hover:text-green-800 font-medium text-sm">Save</button>
                  <button onClick={cancelEdit} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 font-medium text-sm">Cancel</button>
                </td>
              </tr>
            )}
            
            {loading ? (
               Array.from({ length: 5 }).map((_, i) => (
                 <tr key={`skeleton-${i}`} className="animate-pulse bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                   <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-12"></div></td>
                   {columns.map(col => (
                     <td key={col.key} className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div></td>
                   ))}
                   {hasPerms && (allowEdit || allowDelete) && (
                     <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 float-right"></div></td>
                   )}
                 </tr>
               ))
            ) : data.map(row => (
              <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400 font-medium">#{row.id}</td>
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-4 text-sm text-gray-900 dark:text-gray-200 min-w-[120px]">
                    {isEditing === row.id && col.editable ? renderInput(col) : renderCellData(row, col)}
                  </td>
                ))}
                {hasPerms && (allowEdit || allowDelete) && (
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium w-[150px]">
                    {isEditing === row.id ? (
                      <div className="space-x-3">
                        <button onClick={() => handleSave(row.id)} className="text-green-600 dark:text-green-400 hover:text-green-800 transition">Save</button>
                        <button onClick={cancelEdit} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">Cancel</button>
                      </div>
                    ) : (
                      <div className="space-x-3">
                        {allowEdit && <button onClick={() => handleEditClick(row)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 transition">Edit</button>}
                        {allowDelete && <button onClick={() => handleDelete(row.id)} className="text-red-600 dark:text-red-400 hover:text-red-900 transition">Delete</button>}
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!loading && data.length === 0 && isEditing !== 'new' && (
              <tr><td colSpan={columns.length + 2} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">No records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
