// removed unused User import
export const fetchAPI = async (endpoint: string, options: RequestInit = {}) => {
  const defaultHeaders: HeadersInit = {};
  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      // Not authenticated / forbidden
      if (window.location.pathname !== '/login') {
         // handle redirect or event if needed
      }
    }
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'API request failed');
  }

  return response.json();
};

export const api = {
  login: (data: any) => fetchAPI('/api/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => fetchAPI('/api/register', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => fetchAPI('/api/logout', { method: 'POST' }),
  getCurrentUser: () => fetchAPI('/api/current_user'),

  getDashboard: (type: string) => fetchAPI(`/api/dashboard/${type}`),

  getEvents: () => fetchAPI('/api/events'),
  addEvent: (data: any) => fetchAPI('/api/events', { method: 'POST', body: JSON.stringify(data) }),
  
  getTickets: () => fetchAPI('/api/communications/tickets'),
  updateTicket: (id: number, data: any) => fetchAPI(`/api/communications/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  
  // existing model CRUD examples
  getLeads: () => fetchAPI('/api/leads'),
  getSuppliers: () => fetchAPI('/api/suppliers'),
  getSubscriptions: () => fetchAPI('/api/subscriptions'),
  getExpenses: () => fetchAPI('/api/expenses'),
  getSupportTickets: () => fetchAPI('/api/tickets'), // This is the standard support tickets
};
