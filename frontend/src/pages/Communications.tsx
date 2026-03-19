import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { SupportTicket } from '../types';
import { Search, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Communications: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected ticket for side panel
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const data = await api.getTickets();
      setTickets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (ticketId: number) => {
    try {
      const data = await fetch(`/api/communications/tickets/${ticketId}`).then(r => r.json());
      setComments(data.comments || []);
    } catch (e) {}
  };

  useEffect(() => {
    if (selectedTicket) {
      loadComments(selectedTicket.id);
    }
  }, [selectedTicket]);

  const updateStatus = async (ticketId: number, status: string) => {
    try {
      await api.updateTicket(ticketId, { status });
      fetchTickets();
      if (selectedTicket && selectedTicket.id === ticketId) {
          setSelectedTicket(prev => prev ? { ...prev, status: status as any } : null);
      }
    } catch (e) {
      alert("Failed to update status");
    }
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedTicket) return;
    try {
      await fetch(`/api/communications/tickets/${selectedTicket.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment_text: commentText })
      });
      setCommentText('');
      loadComments(selectedTicket.id);
    } catch (e) {}
  };

  const filteredTickets = tickets.filter(t => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (t.buyer_name?.toLowerCase().includes(q) || 
              t.description?.toLowerCase().includes(q) || 
              t.issue_category?.toLowerCase().includes(q));
    }
    return true;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800';
      default: return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed': return 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-400';
      default: return 'bg-white text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading tickets...</div>;

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 fade-in shadow-none bg-transparent">
      {/* Ticket List Panel */}
      <div className={`flex-1 bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col ${selectedTicket ? 'hidden lg:flex' : 'flex'}`}>
        
        {/* Header & Filters */}
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-500" /> Communications Hub
            </h1>
            <span className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-300 text-xs font-semibold px-2.5 py-1 rounded-full">{tickets.length} Tickets</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input type="text" placeholder="Search tickets..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} 
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow" />
            </div>
            
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="py-2 px-3 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white outline-none">
              <option value="all">Any Status</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
            
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="py-2 px-3 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white outline-none">
              <option value="all">Any Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto w-full max-w-full block">
          <table className="min-w-full text-left border-collapse">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900 shadow-sm z-10">
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredTickets.map(ticket => (
                <tr key={ticket.id} onClick={() => setSelectedTicket(ticket)} 
                    className={`cursor-pointer transition-colors hover:bg-indigo-50/50 dark:hover:bg-gray-700/50 
                    ${selectedTicket?.id === ticket.id ? 'bg-indigo-50 dark:bg-gray-700 border-l-4 border-l-indigo-500' : 'border-l-4 border-l-transparent'}`}>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">#{ticket.id}</td>
                  <td className="px-4 py-4 min-w-[200px]">
                    <div className="font-medium text-gray-900 dark:text-white truncate">{ticket.buyer_name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{ticket.issue_category} • {new Date(ticket.created_at).toLocaleDateString()}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-md border inline-flex items-center gap-1 ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <select value={ticket.status} onChange={(e) => { e.stopPropagation(); updateStatus(ticket.id, e.target.value); }} onClick={(e) => e.stopPropagation()}
                      className={`text-xs px-2 py-1.5 rounded-md border border-gray-200 dark:border-gray-600 outline-none ${getStatusColor(ticket.status)}`}
                    >
                      <option value="open">Open</option>
                      <option value="pending">Pending</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {(ticket as any).assigned_to || 'Unassigned'}
                  </td>
                </tr>
              ))}
              {filteredTickets.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">No tickets found matching your criteria.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Side Panel */}
      {selectedTicket && (
        <div className="w-full lg:w-[400px] xl:w-[450px] bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col flex-shrink-0 relative overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-start">
             <div>
               <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-1">Ticket #{selectedTicket.id}</div>
               <h2 className="text-lg font-bold text-gray-900 dark:text-white">{selectedTicket.issue_category}</h2>
               <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">From: {selectedTicket.buyer_name}</p>
             </div>
             <button onClick={() => setSelectedTicket(null)} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 bg-white dark:bg-gray-800 rounded shadow-sm border border-gray-200 dark:border-gray-700 lg:hidden">✕</button>
          </div>

          <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                {selectedTicket.description || 'No description provided.'}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2"><MessageSquare className="w-3 h-3"/> Internal Comments</h3>
              <div className="space-y-4">
                {comments.length === 0 ? <p className="text-xs text-gray-400 italic">No comments yet.</p> : null}
                {comments.map(c => (
                  <div key={c.id} className={`flex flex-col ${c.user === user?.username ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${c.user === user?.username ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-violet-50 rounded-tl-sm'}`}>
                      <div className="font-semibold text-[10px] mb-1 opacity-75">{c.user} • {new Date(c.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                      {c.comment_text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
             <form onSubmit={addComment} className="flex gap-2">
                <input 
                  type="text" 
                  value={commentText} 
                  onChange={e => setCommentText(e.target.value)} 
                  placeholder="Type an internal comment..." 
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button type="submit" disabled={!commentText.trim()} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed">Send</button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Communications;
