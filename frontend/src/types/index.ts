export interface User {
    id: number;
    username: string;
    full_name: string;
    department: string;
    role: 'admin' | 'manager' | 'viewer' | 'it_support';
    profile_image: string;
}

export interface SupportTicket {
    id: number;
    supplier_id: number | null;
    buyer_name: string;
    issue_category: string;
    description: string | null;
    status: 'open' | 'pending' | 'resolved' | 'closed';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    assigned_to_id: number | null;
    created_at: string;
    resolved_at: string | null;
    satisfaction_score: number | null;
    assigned_to?: User;
}

export interface Event {
    id: number;
    title: string;
    start: string;
    end: string;
    user_id: number;
    description: string | null;
}

export interface Expense {
    id: number;
    category: string;
    amount: number;
    date: string;
    description: string;
}

export interface PlatformMetric {
    id: number;
    date: string;
    uptime_percent: number;
    response_time_ms: number;
    incidents: number;
    data_usage_gb: number;
}
