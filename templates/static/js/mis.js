// ========== GLOBALS ==========
let currentEditId = null;
let currentEditType = null;
let charts = {};

// ========== DARK MODE ==========
function toggleDarkMode() {
    document.body.classList.toggle('dark');
    const icon = document.getElementById('darkModeIcon');
    if (document.body.classList.contains('dark')) {
        icon.textContent = '☀️';
        localStorage.setItem('darkMode', 'true');
    } else {
        icon.textContent = '🌙';
        localStorage.setItem('darkMode', 'false');
    }
}

// Load dark mode preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark');
    document.getElementById('darkModeIcon').textContent = '☀️';
}

// ========== NAVIGATION ==========
function navigateTo(page) {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="text-gray-500">Loading...</div></div>';

    // Destroy any existing charts
    Object.values(charts).forEach(chart => chart.destroy());
    charts = {};

    switch(page) {
        case 'home': renderHome(); break;
        case 'operational': renderOperational(); break;
        case 'tactical': renderTactical(); break;
        case 'strategic': renderStrategic(); break;
        case 'sales': renderSales(); break;
        case 'marketing': renderMarketing(); break;
        case 'supplier': renderSupplier(); break;
        case 'support': renderSupport(); break;
        case 'financial': renderFinancial(); break;
        case 'operations': renderOperations(); break;
        case 'dss': renderDSS(); break;
        case 'eis': renderEIS(); break;
        case 'leads': renderLeads(); break;
        case 'suppliers-list': renderSuppliersList(); break;
        case 'subscriptions': renderSubscriptions(); break;
        case 'tickets': renderTickets(); break;
        case 'expenses': renderExpenses(); break;
    }
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    menu.classList.toggle('hidden');
}

// ========== UTILITIES ==========
function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN');
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN');
}

// ========== DASHBOARD RENDERERS ==========

async function renderHome() {
    try {
        const [leads, suppliers, subs, tickets] = await Promise.all([
            fetch('/api/leads').then(r => r.json()),
            fetch('/api/suppliers').then(r => r.json()),
            fetch('/api/subscriptions').then(r => r.json()),
            fetch('/api/tickets').then(r => r.json())
        ]);
        const totalLeads = leads.length;
        const activeSuppliers = suppliers.filter(s => s.status === 'active').length;
        const totalRevenue = subs.reduce((sum, s) => sum + s.amount, 0);
        const openTickets = tickets.filter(t => t.status === 'open').length;

        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
                <p class="text-gray-600 mt-1">Welcome to IndiaMART MIS</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
                    <p class="text-sm text-gray-600 font-medium">Total Leads</p>
                    <p class="text-3xl font-bold text-gray-800 mt-1">${totalLeads}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
                    <p class="text-sm text-gray-600 font-medium">Active Suppliers</p>
                    <p class="text-3xl font-bold text-gray-800 mt-1">${activeSuppliers}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-purple-500">
                    <p class="text-sm text-gray-600 font-medium">Total Revenue</p>
                    <p class="text-3xl font-bold text-gray-800 mt-1">${formatCurrency(totalRevenue)}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
                    <p class="text-sm text-gray-600 font-medium">Open Tickets</p>
                    <p class="text-3xl font-bold text-gray-800 mt-1">${openTickets}</p>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
    } catch (error) {
        console.error('Error loading home:', error);
        document.getElementById('mainContent').innerHTML = '<div class="text-red-500">Error loading data</div>';
    }
}

async function renderOperational() {
    try {
        const res = await fetch('/api/dashboard/operational');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Operational Dashboard</h1>
                <p class="text-gray-600 mt-1">Real-time operational metrics</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
                    <p class="text-sm text-gray-600 font-medium">Leads Today</p>
                    <p class="text-4xl font-bold text-blue-600 mt-2">${data.leads_today}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-orange-500">
                    <p class="text-sm text-gray-600 font-medium">Tickets Today</p>
                    <p class="text-4xl font-bold text-orange-600 mt-2">${data.tickets_today}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
                    <p class="text-sm text-gray-600 font-medium">New Suppliers</p>
                    <p class="text-4xl font-bold text-green-600 mt-2">${data.suppliers_today}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-purple-500">
                    <p class="text-sm text-gray-600 font-medium">Active Subscriptions</p>
                    <p class="text-4xl font-bold text-purple-600 mt-2">${data.active_subs}</p>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
    } catch (error) {
        console.error('Error loading operational:', error);
    }
}

async function renderTactical() {
    try {
        const res = await fetch('/api/dashboard/tactical');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Tactical Dashboard</h1>
                <p class="text-gray-600 mt-1">Monthly KPIs and trends</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <p class="text-sm text-gray-600 font-medium">Monthly Revenue</p>
                    <p class="text-3xl font-bold text-gray-800 mt-2">${formatCurrency(data.monthly_revenue)}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <p class="text-sm text-gray-600 font-medium">Monthly Leads</p>
                    <p class="text-3xl font-bold text-gray-800 mt-2">${data.leads_month}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <p class="text-sm text-gray-600 font-medium">Conversion Rate</p>
                    <p class="text-3xl font-bold text-gray-800 mt-2">${data.conversion_rate}%</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <p class="text-sm text-gray-600 font-medium">Active Suppliers</p>
                    <p class="text-3xl font-bold text-gray-800 mt-2">${data.active_suppliers}</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <p class="text-sm text-gray-600 font-medium">Avg Resolution Time</p>
                    <p class="text-3xl font-bold text-gray-800 mt-2">${data.avg_resolution_hours}h</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <p class="text-sm text-gray-600 font-medium">Cost Per Lead</p>
                    <p class="text-3xl font-bold text-gray-800 mt-2">${formatCurrency(data.cost_per_lead)}</p>
                </div>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">6-Month Trends</h3>
                <div class="chart-container">
                    <canvas id="tacticalChart"></canvas>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            const ctx = document.getElementById('tacticalChart').getContext('2d');
            charts.tactical = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.months,
                    datasets: [
                        { label: 'Leads', data: data.lead_trend, borderColor: '#3B82F6', tension: 0.3 },
                        { label: 'Suppliers', data: data.supplier_trend, borderColor: '#10B981', tension: 0.3 },
                        { label: 'Subscriptions', data: data.subscription_trend, borderColor: '#8B5CF6', tension: 0.3 },
                        { label: 'Tickets', data: data.ticket_trend, borderColor: '#F59E0B', tension: 0.3 }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading tactical:', error);
    }
}

async function renderStrategic() {
    try {
        const res = await fetch('/api/dashboard/strategic');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Strategic Dashboard</h1>
                <p class="text-gray-600 mt-1">High-level strategic metrics</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div class="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">YTD Revenue</p>
                    <p class="text-4xl font-bold mt-2">${formatCurrency(data.ytd_revenue)}</p>
                </div>
                <div class="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Active Suppliers</p>
                    <p class="text-4xl font-bold mt-2">${data.total_active_suppliers}</p>
                </div>
                <div class="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Market Share</p>
                    <p class="text-4xl font-bold mt-2">${data.market_share}%</p>
                </div>
                <div class="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">YoY Growth</p>
                    <p class="text-4xl font-bold mt-2">${data.growth}%</p>
                </div>
                <div class="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Avg Uptime</p>
                    <p class="text-4xl font-bold mt-2">${data.avg_uptime}%</p>
                </div>
                <div class="bg-gradient-to-br from-pink-500 to-pink-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Customer Satisfaction</p>
                    <p class="text-4xl font-bold mt-2">${data.avg_satisfaction}/5</p>
                </div>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Yearly Revenue Trend</h3>
                <div class="chart-container">
                    <canvas id="strategicChart"></canvas>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            const ctx = document.getElementById('strategicChart').getContext('2d');
            charts.strategic = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.years,
                    datasets: [{
                        label: 'Revenue (₹)',
                        data: data.revenues,
                        backgroundColor: '#3B82F6'
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading strategic:', error);
    }
}

async function renderSales() {
    try {
        const res = await fetch('/api/dashboard/sales');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Sales Dashboard</h1>
                <p class="text-gray-600 mt-1">Sales performance and revenue metrics</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Revenue by Region</h3>
                    <div class="chart-container"><canvas id="regionChart"></canvas></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Revenue by Plan</h3>
                    <div class="chart-container"><canvas id="planChart"></canvas></div>
                </div>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Sales Rep Performance</h3>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead><tr><th>Sales Rep</th><th>Subscriptions</th><th>Revenue</th></tr></thead>
                        <tbody>
                            ${data.rep_performance.map(rep => `<tr><td>${rep.name}</td><td>${rep.count}</td><td>${formatCurrency(rep.revenue)}</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.region = new Chart(document.getElementById('regionChart'), {
                type: 'doughnut',
                data: {
                    labels: data.region_revenue.map(r => r.region),
                    datasets: [{ data: data.region_revenue.map(r => r.revenue), backgroundColor: ['#3B82F6','#10B981','#F59E0B','#EF4444'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
            charts.plan = new Chart(document.getElementById('planChart'), {
                type: 'pie',
                data: {
                    labels: data.plan_revenue.map(p => p.plan),
                    datasets: [{ data: data.plan_revenue.map(p => p.revenue), backgroundColor: ['#6366F1','#EC4899','#14B8A6'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading sales:', error);
    }
}

async function renderMarketing() {
    try {
        const res = await fetch('/api/dashboard/marketing');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Marketing Dashboard</h1>
                <p class="text-gray-600 mt-1">Marketing performance and lead analytics</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Leads by Source</h3>
                    <div class="chart-container"><canvas id="sourceChart"></canvas></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Conversion Rate by Source</h3>
                    <div class="chart-container"><canvas id="conversionChart"></canvas></div>
                </div>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Campaign Performance</h3>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead><tr><th>Campaign</th><th>Total Leads</th><th>Converted</th><th>Conversion Rate</th></tr></thead>
                        <tbody>
                            ${data.campaign_data.map(c => `<tr><td>${c.campaign}</td><td>${c.total}</td><td>${c.converted}</td><td>${((c.converted/c.total)*100).toFixed(1)}%</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.source = new Chart(document.getElementById('sourceChart'), {
                type: 'bar',
                data: {
                    labels: data.source_counts.map(s => s.source),
                    datasets: [{ label: 'Leads', data: data.source_counts.map(s => s.count), backgroundColor: '#3B82F6' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
            charts.conversion = new Chart(document.getElementById('conversionChart'), {
                type: 'bar',
                data: {
                    labels: data.conversion_by_source.map(c => c.source),
                    datasets: [{ label: 'Conversion Rate (%)', data: data.conversion_by_source.map(c => c.rate), backgroundColor: '#10B981' }]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { max: 100 } } }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading marketing:', error);
    }
}

async function renderSupplier() {
    try {
        const res = await fetch('/api/dashboard/supplier');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Supplier Management</h1>
                <p class="text-gray-600 mt-1">Supplier analytics and management</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Supplier Status</h3>
                    <div class="chart-container"><canvas id="statusChart"></canvas></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Suppliers by Region</h3>
                    <div class="chart-container"><canvas id="regionSupplierChart"></canvas></div>
                </div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Top Rated Suppliers</h3>
                    <div class="space-y-3">
                        ${data.top_suppliers.slice(0,5).map(s => `<div class="flex justify-between p-3 bg-gray-50 rounded-lg"><span>${s.company_name}</span><span class="text-yellow-500">${'⭐'.repeat(s.rating)}</span></div>`).join('')}
                    </div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Key Metrics</h3>
                    <div class="space-y-4">
                        <div class="flex justify-between"><span>Total Suppliers</span><span class="text-2xl font-bold">${data.status_counts.reduce((a,b) => a + b.count, 0)}</span></div>
                        <div class="flex justify-between"><span>Total Complaints</span><span class="text-2xl font-bold text-red-600">${data.total_complaints}</span></div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.status = new Chart(document.getElementById('statusChart'), {
                type: 'doughnut',
                data: {
                    labels: data.status_counts.map(s => s.status),
                    datasets: [{ data: data.status_counts.map(s => s.count), backgroundColor: ['#10B981','#EF4444','#F59E0B'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
            charts.region = new Chart(document.getElementById('regionSupplierChart'), {
                type: 'bar',
                data: {
                    labels: data.region_counts.map(r => r.region),
                    datasets: [{ label: 'Suppliers', data: data.region_counts.map(r => r.count), backgroundColor: '#8B5CF6' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading supplier:', error);
    }
}

async function renderSupport() {
    try {
        const res = await fetch('/api/dashboard/support');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Customer Support</h1>
                <p class="text-gray-600 mt-1">Support ticket analytics</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div class="bg-white p-6 rounded-xl shadow-md"><p class="text-sm text-gray-600">Total Tickets</p><p class="text-3xl font-bold mt-2">${data.status_counts.reduce((a,b) => a + b.count,0)}</p></div>
                <div class="bg-white p-6 rounded-xl shadow-md"><p class="text-sm text-gray-600">Open Tickets</p><p class="text-3xl font-bold text-red-600 mt-2">${data.status_counts.find(s => s.status === 'open')?.count || 0}</p></div>
                <div class="bg-white p-6 rounded-xl shadow-md"><p class="text-sm text-gray-600">Avg Resolution Time</p><p class="text-3xl font-bold text-blue-600 mt-2">${data.avg_resolution_hours}h</p></div>
                <div class="bg-white p-6 rounded-xl shadow-md"><p class="text-sm text-gray-600">Satisfaction Score</p><p class="text-3xl font-bold text-green-600 mt-2">${data.avg_satisfaction}/5</p></div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Ticket Status</h3>
                    <div class="chart-container"><canvas id="ticketStatusChart"></canvas></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Issue Categories</h3>
                    <div class="chart-container"><canvas id="categoryChart"></canvas></div>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.ticketStatus = new Chart(document.getElementById('ticketStatusChart'), {
                type: 'pie',
                data: {
                    labels: data.status_counts.map(s => s.status),
                    datasets: [{ data: data.status_counts.map(s => s.count), backgroundColor: ['#EF4444','#F59E0B','#10B981','#6B7280'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
            charts.category = new Chart(document.getElementById('categoryChart'), {
                type: 'doughnut',
                data: {
                    labels: data.category_counts.map(c => c.category),
                    datasets: [{ data: data.category_counts.map(c => c.count), backgroundColor: ['#3B82F6','#8B5CF6','#EC4899','#14B8A6','#F59E0B'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading support:', error);
    }
}

async function renderFinancial() {
    try {
        const res = await fetch('/api/dashboard/financial');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Financial Dashboard</h1>
                <p class="text-gray-600 mt-1">Financial overview and analysis</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                <div class="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Total Revenue</p>
                    <p class="text-3xl font-bold mt-2">${formatCurrency(data.total_revenue)}</p>
                </div>
                <div class="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Total Expenses</p>
                    <p class="text-3xl font-bold mt-2">${formatCurrency(data.total_expenses)}</p>
                </div>
                <div class="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Net Profit</p>
                    <p class="text-3xl font-bold mt-2">${formatCurrency(data.profit)}</p>
                </div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Expense by Category</h3>
                    <div class="chart-container"><canvas id="expenseChart"></canvas></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Monthly Revenue vs Expenses</h3>
                    <div class="chart-container"><canvas id="monthlyChart"></canvas></div>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.expense = new Chart(document.getElementById('expenseChart'), {
                type: 'doughnut',
                data: {
                    labels: data.expense_by_cat.map(e => e.category),
                    datasets: [{ data: data.expense_by_cat.map(e => e.amount), backgroundColor: ['#3B82F6','#10B981','#F59E0B','#8B5CF6','#EC4899'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
            charts.monthly = new Chart(document.getElementById('monthlyChart'), {
                type: 'bar',
                data: {
                    labels: data.months,
                    datasets: [
                        { label: 'Revenue', data: data.revenue_data, backgroundColor: '#10B981' },
                        { label: 'Expenses', data: data.expense_data, backgroundColor: '#EF4444' }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading financial:', error);
    }
}

async function renderOperations() {
    try {
        const res = await fetch('/api/dashboard/operations');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Operations Dashboard</h1>
                <p class="text-gray-600 mt-1">Platform performance metrics</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
                    <p class="text-sm text-gray-600">Avg Platform Uptime</p>
                    <p class="text-4xl font-bold text-green-600 mt-2">${data.avg_uptime}%</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
                    <p class="text-sm text-gray-600">Avg Response Time</p>
                    <p class="text-4xl font-bold text-blue-600 mt-2">${data.avg_response}ms</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
                    <p class="text-sm text-gray-600">Total Incidents (30d)</p>
                    <p class="text-4xl font-bold text-red-600 mt-2">${data.total_incidents}</p>
                </div>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Last 7 Days Metrics</h3>
                <div class="chart-container">
                    <canvas id="operationsChart"></canvas>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.operations = new Chart(document.getElementById('operationsChart'), {
                type: 'line',
                data: {
                    labels: data.dates,
                    datasets: [
                        { label: 'Uptime %', data: data.uptime, borderColor: '#10B981', yAxisID: 'y' },
                        { label: 'Response (ms)', data: data.response, borderColor: '#3B82F6', yAxisID: 'y1' }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { type: 'linear', position: 'left' }, y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false } } }
                }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading operations:', error);
    }
}

async function renderDSS() {
    try {
        const res = await fetch('/api/dashboard/dss');
        const data = await res.json();
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const forecastLabel = nextMonth.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
        const labels = [...data.months, forecastLabel];
        const actual = [...data.revenues, null];
        const forecast = [...data.revenues.map(() => null), data.forecast];
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Decision Support System</h1>
                <p class="text-gray-600 mt-1">Revenue forecasting and analytics</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div class="bg-gradient-to-br from-purple-500 to-purple-600 p-8 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Forecasted Revenue</p>
                    <p class="text-sm opacity-75">${forecastLabel}</p>
                    <p class="text-5xl font-bold mt-3">${formatCurrency(data.forecast)}</p>
                    <p class="text-xs mt-2 opacity-75">Based on 3-month moving average</p>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Last 6 Months Revenue</h3>
                    <div class="space-y-3">
                        ${data.months.map((m,i) => `<div class="flex justify-between"><span>${m}</span><span class="font-semibold">${formatCurrency(data.revenues[i])}</span></div>`).join('')}
                    </div>
                </div>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Revenue Trend & Forecast</h3>
                <div class="chart-container">
                    <canvas id="dssChart"></canvas>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.dss = new Chart(document.getElementById('dssChart'), {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        { label: 'Actual Revenue', data: actual, borderColor: '#3B82F6', tension: 0.3 },
                        { label: 'Forecast', data: forecast, borderColor: '#8B5CF6', borderDash: [5,5], tension: 0.3 }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading DSS:', error);
    }
}

async function renderEIS() {
    try {
        const res = await fetch('/api/dashboard/eis');
        const data = await res.json();
        const html = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800">Executive Information System</h1>
                <p class="text-gray-600 mt-1">Executive-level strategic insights</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div class="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">YTD Revenue</p>
                    <p class="text-3xl font-bold mt-2">${formatCurrency(data.ytd_revenue)}</p>
                </div>
                <div class="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Active Suppliers</p>
                    <p class="text-3xl font-bold mt-2">${data.total_active_suppliers}</p>
                </div>
                <div class="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">Market Share</p>
                    <p class="text-3xl font-bold mt-2">${data.market_share}%</p>
                </div>
                <div class="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl shadow-md text-white">
                    <p class="text-sm opacity-90">YoY Growth</p>
                    <p class="text-3xl font-bold mt-2">+${data.growth}%</p>
                </div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Yearly Revenue Growth</h3>
                    <div class="chart-container"><canvas id="eisRevenueChart"></canvas></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-md">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Market Share Trend</h3>
                    <div class="chart-container"><canvas id="eisMarketChart"></canvas></div>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
        setTimeout(() => {
            charts.eisRevenue = new Chart(document.getElementById('eisRevenueChart'), {
                type: 'bar',
                data: {
                    labels: data.years,
                    datasets: [{ label: 'Revenue (₹)', data: data.revenues, backgroundColor: '#3B82F6' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
            charts.eisMarket = new Chart(document.getElementById('eisMarketChart'), {
                type: 'line',
                data: {
                    labels: data.years,
                    datasets: [{ label: 'Market Share %', data: data.market_trend, borderColor: '#10B981', fill: true }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }, 100);
    } catch (error) {
        console.error('Error loading EIS:', error);
    }
}

// ========== CRUD MANAGEMENT ==========
async function renderLeads() {
    try {
        const leads = await fetch('/api/leads').then(r => r.json());
        let rows = '';
        leads.slice(0, 50).forEach(lead => {
            rows += `
                <tr class="border-b hover:bg-gray-50">
                    <td class="py-3 px-4">${lead.id}</td>
                    <td class="py-3 px-4">${lead.buyer_name}</td>
                    <td class="py-3 px-4">${lead.buyer_contact}</td>
                    <td class="py-3 px-4">${lead.source}</td>
                    <td class="py-3 px-4">${lead.campaign || ''}</td>
                    <td class="py-3 px-4">${formatDate(lead.date_generated)}</td>
                    <td class="py-3 px-4"><span class="px-2 py-1 text-xs rounded-full ${lead.converted ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}">${lead.converted ? 'Converted' : 'Pending'}</span></td>
                    <td class="py-3 px-4">
                        <button onclick="showEditLeadForm(${lead.id})" class="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">Edit</button>
                        <button onclick="deleteLead(${lead.id})" class="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                    </td>
                </tr>
            `;
        });

        const html = `
            <div class="mb-6 flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold text-gray-800">Leads Management</h1>
                    <p class="text-gray-600 mt-1">Manage customer leads</p>
                </div>
                <button onclick="showAddLeadForm()" class="px-6 py-3 bg-indiamart-blue text-white rounded-lg font-semibold hover:bg-opacity-90">➕ Add Lead</button>
            </div>
            <div id="addLeadForm" class="hidden mb-6 bg-white p-6 rounded-xl shadow-md">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Add New Lead</h3>
                <form onsubmit="addLead(event)" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label class="block text-sm font-medium text-gray-700 mb-2">Buyer Name</label><input type="text" id="lead_buyer_name" required class="w-full px-4 py-2 border border-gray-300 rounded-lg"></div>
                        <div><label class="block text-sm font-medium text-gray-700 mb-2">Contact Email</label><input type="email" id="lead_buyer_contact" required class="w-full px-4 py-2 border border-gray-300 rounded-lg"></div>
                        <div><label class="block text-sm font-medium text-gray-700 mb-2">Source</label>
                            <select id="lead_source" required class="w-full px-4 py-2 border border-gray-300 rounded-lg">
                                <option value="Website">Website</option><option value="Mobile App">Mobile App</option><option value="Referral">Referral</option><option value="Advertisement">Advertisement</option><option value="Social Media">Social Media</option>
                            </select>
                        </div>
                        <div><label class="block text-sm font-medium text-gray-700 mb-2">Campaign</label><input type="text" id="lead_campaign" class="w-full px-4 py-2 border border-gray-300 rounded-lg"></div>
                        <div><label class="flex items-center mt-6"><input type="checkbox" id="lead_converted" class="w-5 h-5 text-indiamart-blue border-gray-300 rounded"><span class="ml-2 text-sm font-medium text-gray-700">Converted</span></label></div>
                    </div>
                    <div class="flex gap-3"><button type="submit" class="px-6 py-2 bg-indiamart-blue text-white rounded-lg font-medium">Save Lead</button><button type="button" onclick="hideAddLeadForm()" class="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg font-medium">Cancel</button></div>
                </form>
            </div>
            <div class="bg-white rounded-xl shadow-md overflow-hidden">
                <div class="overflow-x-auto"><table class="w-full"><thead class="bg-gray-50"><tr><th>ID</th><th>Buyer Name</th><th>Contact</th><th>Source</th><th>Campaign</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows}</tbody></table></div>
                ${leads.length > 50 ? `<div class="p-4 bg-gray-50 text-center text-sm text-gray-600">Showing 50 of ${leads.length} leads</div>` : ''}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = html;
    } catch (error) {
        console.error('Error loading leads:', error);
    }
}

function showAddLeadForm() {
    currentEditId = null;
    currentEditType = null;
    document.getElementById('addLeadForm').querySelector('h3').textContent = 'Add New Lead';
    document.getElementById('addLeadForm').querySelector('form').reset();
    document.getElementById('addLeadForm').classList.remove('hidden');
}

function hideAddLeadForm() {
    document.getElementById('addLeadForm').classList.add('hidden');
    currentEditId = null;
    currentEditType = null;
}

async function showEditLeadForm(id) {
    const leads = await fetch('/api/leads').then(r => r.json());
    const lead = leads.find(l => l.id === id);
    if (!lead) return;
    currentEditId = id;
    currentEditType = 'lead';
    document.getElementById('lead_buyer_name').value = lead.buyer_name;
    document.getElementById('lead_buyer_contact').value = lead.buyer_contact;
    document.getElementById('lead_source').value = lead.source;
    document.getElementById('lead_campaign').value = lead.campaign || '';
    document.getElementById('lead_converted').checked = lead.converted;
    document.getElementById('addLeadForm').querySelector('h3').textContent = 'Edit Lead';
    document.getElementById('addLeadForm').classList.remove('hidden');
}

async function addLead(event) {
    event.preventDefault();
    const data = {
        buyer_name: document.getElementById('lead_buyer_name').value,
        buyer_contact: document.getElementById('lead_buyer_contact').value,
        source: document.getElementById('lead_source').value,
        campaign: document.getElementById('lead_campaign').value,
        converted: document.getElementById('lead_converted').checked
    };
    if (currentEditId && currentEditType === 'lead') {
        await fetch(`/api/leads/${currentEditId}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        alert('Lead updated successfully!');
    } else {
        await fetch('/api/leads', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        alert('Lead added successfully!');
    }
    renderLeads();
}

async function deleteLead(id) {
    if (confirm('Are you sure you want to delete this lead?')) {
        await fetch(`/api/leads/${id}`, { method: 'DELETE' });
        alert('Lead deleted successfully!');
        renderLeads();
    }
}

// For brevity, the other CRUD pages (suppliers, subscriptions, tickets, expenses) follow the exact same pattern.
// You can copy the logic from leads and adapt to the respective data structures.
// We'll provide minimal placeholders for now to ensure navigation works.

async function renderSuppliersList() {
    document.getElementById('mainContent').innerHTML = '<div>Suppliers List - Implement similarly to leads.</div>';
}

async function renderSubscriptions() {
    document.getElementById('mainContent').innerHTML = '<div>Subscriptions - Implement similarly to leads.</div>';
}

async function renderTickets() {
    document.getElementById('mainContent').innerHTML = '<div>Tickets - Implement similarly to leads.</div>';
}

async function renderExpenses() {
    document.getElementById('mainContent').innerHTML = '<div>Expenses - Implement similarly to leads.</div>';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    navigateTo('home');
});