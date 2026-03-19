
import { GenericDashboard } from '../components/GenericDashboard';
import type { KPIDef, ChartDef } from '../components/GenericDashboard';

const createDashboard = (title: string, endpoint: string, kpis: KPIDef[], charts: ChartDef[]) => {
  return () => <GenericDashboard title={title} fetchUrl={`/api/dashboard/${endpoint}`} kpis={kpis} charts={charts} />;
};

export const Operational = createDashboard('Operational Performance Dashboard', 'operational', [
  { key: 'unique_inquiries', label: 'Daily Unique Inquiries', format: 'number', icon: '🔍' },
  { key: 'leads_today', label: 'BuyLeads Generated', format: 'number', icon: '🎯' },
  { key: 'suppliers_today', label: 'Supplier Registrations', format: 'number', icon: '🏢' },
  { key: 'whatsapp_interactions', label: 'WhatsApp Interactions', format: 'number', icon: '📱' },
  { key: 'chat_conversations', label: 'Chat Conversations', format: 'number', icon: '💬' },
  { key: 'ai_matchmaking_ratio', label: 'AI Matchmaking (Suppliers/Lead)', format: 'number', icon: '🤖' },
], []);

export const Tactical = createDashboard('Tactical Subscriptions Dashboard', 'tactical', [
  { key: 'monthly_revenue', label: 'Collections (Month)', format: 'currency', icon: '💰' },
  { key: 'conversion_rate', label: 'Buyer Inquiry Conversion Rate', format: 'percent', icon: '📈' },
  { key: 'arpu_growth', label: 'ARPU Growth (Platinum)', format: 'percent', icon: '🚀' },
  { key: 'platinum_renewal', label: 'Platinum Renewal Target', format: 'percent', icon: '🏆' },
  { key: 'silver_first_year', label: 'Silver First-Year (Challenge)', format: 'percent', icon: '⚠️' },
  { key: 'active_suppliers', label: 'Active Sellers', format: 'number', icon: '🏭' },
], [
  { title: 'Six Month BuyLead Trend', type: 'line', labelsKey: 'months', datasets: [{ label: 'BuyLeads', dataKey: 'lead_trend' }] },
  { title: 'First-Year Retention Monitor (Silver vs Platinum)', type: 'line', labelsKey: 'retention_trend.month', datasets: [{ label: 'Silver Retention %', dataKey: 'retention_trend.silver' }, { label: 'Platinum Renewal %', dataKey: 'retention_trend.platinum' }] },
]);

export const Strategic = createDashboard('Strategic Corporate Dashboard', 'strategic', [
  { key: 'ytd_revenue', label: 'Total Revenue (FY25)', format: 'currency', icon: '📈' },
  { key: 'collections', label: 'Collections from Customers', format: 'currency', icon: '💵' },
  { key: 'deferred_revenue', label: 'Deferred Revenue', format: 'currency', icon: '🏦' },
  { key: 'cash_reserve', label: 'Cash Reserve (Over)', format: 'currency', icon: '💰' },
  { key: 'ebitda_margin', label: 'EBITDA Margin', format: 'percent', icon: '📊' },
  { key: 'total_active_suppliers', label: 'Paying Suppliers', format: 'number', icon: '🏢' },
], [
  { title: 'Historical Revenue (Years)', type: 'bar', labelsKey: 'years', datasets: [{ label: 'Revenue', dataKey: 'revenues' }], format: 'currency' },
  { title: 'Platinum Customer Insights (Revenue by Segment)', type: 'doughnut', labelsKey: 'segment_revenue.segment', datasets: [{ label: 'Revenue', dataKey: 'segment_revenue.revenue' }], format: 'currency' },
]);

export const Sales = createDashboard('Sales Dashboard', 'sales', [
  { key: 'total_revenue', label: 'Total Revenue', format: 'currency', icon: '💰' },
], [
  { title: 'Revenue Trend (6 Mos)', type: 'line', labelsKey: 'months', datasets: [{ label: 'Revenue', dataKey: 'monthly_rev', borderColor: '#10B981', backgroundColor: '#10B98180' }], format: 'currency' },
  { title: 'Revenue by Region', type: 'doughnut', labelsKey: 'region_revenue.region', datasets: [{ label: 'Revenue', dataKey: 'region_revenue.revenue' }], format: 'currency' },
  { title: 'Revenue by Plan', type: 'pie', labelsKey: 'plan_revenue.plan', datasets: [{ label: 'Revenue', dataKey: 'plan_revenue.revenue' }], format: 'currency' },
  { title: 'Top Sales Reps', type: 'bar', labelsKey: 'rep_performance.name', datasets: [{ label: 'Revenue Generated', dataKey: 'rep_performance.revenue' }], format: 'currency' },
]);

export const Marketing = createDashboard('Marketing Dashboard', 'marketing', [
  { key: 'cost_per_lead', label: 'Marketing Cost Per Lead', format: 'currency', icon: '💸' },
], [
  { title: 'Leads By Source', type: 'doughnut', labelsKey: 'source_counts.source', datasets: [{ label: 'Leads', dataKey: 'source_counts.count' }] },
  { title: 'Conversion Rate By Source (%)', type: 'bar', labelsKey: 'conversion_by_source.source', datasets: [{ label: 'Conv. Rate', dataKey: 'conversion_by_source.rate', backgroundColor: '#8B5CF680', borderColor: '#8B5CF6' }] },
  { title: 'Campaign Performance (Converted)', type: 'bar', labelsKey: 'campaign_data.campaign', datasets: [{ label: 'Converted Leads', dataKey: 'campaign_data.converted', backgroundColor: '#EC489980', borderColor: '#EC4899' }, { label: 'Total Leads', dataKey: 'campaign_data.total', backgroundColor: '#9CA3AF80', borderColor: '#9CA3AF' }] },
]);

// Include simple exports for the rest using standard patterns
export const SupplierDash = createDashboard('Supplier Dashboard', 'supplier', [
  { key: 'total_complaints', label: 'Total Open Complaints', format: 'number', icon: '📣' },
], []);

export const Support = createDashboard('Support Center', 'support', [
  { key: 'avg_resolution_hours', label: 'Avg Resolution Time (hrs)', format: 'number', icon: '⏱️' },
  { key: 'avg_satisfaction', label: 'Avg Satisfaction Rating', format: 'number', icon: '⭐' },
], [
  { title: 'Tickets By Status', type: 'doughnut', labelsKey: 'status_counts.status', datasets: [{ label: 'Tickets', dataKey: 'status_counts.count' }] },
  { title: 'Tickets By Category', type: 'pie', labelsKey: 'category_counts.category', datasets: [{ label: 'Tickets', dataKey: 'category_counts.count' }] },
]);

export const Financial = createDashboard('Financial Dashboard', 'financial', [
  { key: 'total_revenue', label: 'Total Revenue', format: 'currency', icon: '💰' },
  { key: 'total_expenses', label: 'Total Expenses', format: 'currency', icon: '💸' },
  { key: 'profit', label: 'Net Profit', format: 'currency', icon: '📈' },
], [
  { title: 'Revenue & Expenses Trend (6 Mos)', type: 'line', labelsKey: 'months', datasets: [{ label: 'Revenue', dataKey: 'revenue_data', borderColor: '#10B981', backgroundColor: '#10B98180' }, { label: 'Expenses', dataKey: 'expense_data', borderColor: '#EF4444', backgroundColor: '#EF444480' }], format: 'currency' },
  { title: 'Expenses by Category', type: 'doughnut', labelsKey: 'expense_by_cat.category', datasets: [{ label: 'Amount', dataKey: 'expense_by_cat.amount' }], format: 'currency' },
]);

export const ITPlatform = createDashboard('Platform Metrics', 'operations', [
  { key: 'avg_uptime', label: '30-Day Avg Uptime', format: 'percent', icon: '⚡' },
  { key: 'total_incidents', label: 'Total Incidents (30 Days)', format: 'number', icon: '🧯' },
  { key: 'avg_response', label: 'Avg Response Time (ms)', format: 'number', icon: '⏱️' },
], [
  { title: 'Daily Uptime Trend (7 Days)', type: 'line', labelsKey: 'dates', datasets: [{ label: 'Uptime %', dataKey: 'uptime', borderColor: '#8B5CF6', backgroundColor: '#8B5CF680' }] },
  { title: 'Daily Response Time (7 Days)', type: 'bar', labelsKey: 'dates', datasets: [{ label: 'Response Time (ms)', dataKey: 'response', backgroundColor: '#F59E0B80', borderColor: '#F59E0B' }] },
]);

// Phase 6 Advanced Analytics Components
export const SupplierAnalytics = createDashboard('Supplier Segmentation Analytics', 'supplier-segmentation', [
  { key: 'total_platinum', label: 'Platinum Sellers', format: 'number', icon: '🏆' },
  { key: 'total_gold', label: 'Gold Sellers', format: 'number', icon: '⭐' },
  { key: 'total_silver', label: 'Silver Sellers', format: 'number', icon: '🥈' },
  { key: 'silver_churn_rate', label: 'Silver Churn Rate', format: 'percent', icon: '📉' },
], [
  { title: 'Segment Distribution', type: 'pie', labelsKey: 'segment_counts.segment', datasets: [{ label: 'Suppliers', dataKey: 'segment_counts.count' }] },
  { title: 'Revenue Contribution', type: 'doughnut', labelsKey: 'segment_revenue.segment', datasets: [{ label: 'Revenue', dataKey: 'segment_revenue.revenue' }], format: 'currency' },
  { title: 'Churn by Segment', type: 'bar', labelsKey: 'churn_stats.segment', datasets: [{ label: 'Churned/Inactive', dataKey: 'churn_stats.count', backgroundColor: '#EF444480', borderColor: '#EF4444' }] },
]);

export const BuyerInsights = createDashboard('Buyer Behavior Metrics', 'buyer-behavior', [
  { key: 'total_leads', label: 'Total Inquiries (Monthly)', format: 'number', icon: '🔍' },
  { key: 'conversion_rate', label: 'Inquiry Conversion', format: 'percent', icon: '📈' },
  { key: 'repeat_percentage', label: 'Repeat Buyer Rate', format: 'percent', icon: '🔁' },
], [
  { title: 'Inquiries by Source', type: 'doughnut', labelsKey: 'source_stats.source', datasets: [{ label: 'Inquiries', dataKey: 'source_stats.count' }] },
  { title: 'Monthly Inquiry Volume Trend', type: 'line', labelsKey: 'trend_months', datasets: [{ label: 'Unique Inquiries', dataKey: 'inquiry_trend', borderColor: '#3B82F6', backgroundColor: '#3B82F680' }] },
]);

export const RevenueAssurance = createDashboard('Revenue Assurance', 'revenue-assurance', [
  { key: 'deferred_amount', label: 'Deferred Revenue', format: 'currency', icon: '🏦' },
  { key: 'collections_amount', label: 'Collections (YTD)', format: 'currency', icon: '💵' },
  { key: 'cash_reserve', label: 'Cash Reserve', format: 'currency', icon: '💰' },
  { key: 'renewals.days_30', label: 'Renewals (30 Days)', format: 'number', icon: '📅' },
], [
  { title: 'Deferred vs Collections Trend', type: 'line', labelsKey: 'trend_months', datasets: [{ label: 'Deferred Revenue', dataKey: 'deferred_trend', borderColor: '#F59E0B', backgroundColor: '#F59E0B80' }, { label: 'Collections', dataKey: 'collections_trend', borderColor: '#10B981', backgroundColor: '#10B98180' }], format: 'currency' },
]);


export const DSSForecast = createDashboard('DSS Capacity Forecast', 'dss', [
  { key: 'forecast', label: 'Forecasted Revenue (Next Month)', format: 'currency', icon: '🔮' },
], [
  { title: 'Historical vs Forecast Trend', type: 'line', labelsKey: 'months', datasets: [{ label: 'Recorded Revenue', dataKey: 'revenues' }], format: 'currency' }
]);

export const EISSummary = createDashboard('EIS Exec Summary', 'eis', [
  { key: 'ytd_revenue', label: 'Year To Date Revenue', format: 'currency', icon: '📈' },
  { key: 'market_share', label: 'Estimated Market Share', format: 'percent', icon: '🌍' },
], [
  { title: 'Internal Revenue vs Market Trend', type: 'line', labelsKey: 'years', datasets: [{ label: 'Our Revenue', dataKey: 'revenues' }], format: 'currency' }
]);

export default Operational;
