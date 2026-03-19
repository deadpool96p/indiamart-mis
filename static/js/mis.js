console.log('mis.js loaded');

const userRole = document.querySelector('meta[name="user-role"]')?.content || 'viewer';
let currentPage = 'home';
let charts = {};

const apiCache = new Map();

// Utility function for API calls with error handling
async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API call failed for ${url}:`, error);
        throw error;
    }
}

// Simple in-memory cache for GET calls (keyed by URL) with TTL.
function cachedApiCall(url, options = {}, ttlMs = 5 * 60 * 1000) {
    const cacheKey = url + JSON.stringify(options);
    const cached = apiCache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) {
        return Promise.resolve(cached.data);
    }
    return apiCall(url, options).then(data => {
        apiCache.set(cacheKey, { data, expiry: Date.now() + ttlMs });
        return data;
    });
}

function invalidateApiCache(urlStartsWith) {
    for (const key of apiCache.keys()) {
        if (key.startsWith(urlStartsWith)) {
            apiCache.delete(key);
        }
    }
}


// Utility function to show error messages
function showError(message, container = document.getElementById('mainContent')) {
    container.innerHTML = `
        <div class="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-4">
            <div class="flex items-center">
                <span class="text-xl mr-2">⚠️</span>
                <span>${message}</span>
            </div>
            <button onclick="navigateTo(currentPage)" class="mt-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded">
                Try Again
            </button>
        </div>
    `;
}

function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'bg-red-500 text-white' : type === 'success' ? 'bg-green-500 text-white' : 'bg-gray-900 text-white'} `;
    toast.innerHTML = `
        <div class="flex items-start gap-2">
            <div class="flex-1 text-sm">${message}</div>
            <button class="text-white opacity-70 hover:opacity-100" aria-label="Dismiss">✕</button>
        </div>
    `;
    toast.querySelector('button').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
}

function showConfirm(message, onConfirm, onCancel) {
    const modal = document.getElementById('confirmModal');
    const msg = document.getElementById('confirmModalMessage');
    const confirmBtn = document.getElementById('confirmModalConfirm');
    const cancelBtn = document.getElementById('confirmModalCancel');
    if (!modal || !msg || !confirmBtn || !cancelBtn) return;
    msg.textContent = message;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');

    const cleanup = () => {
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
        confirmBtn.onclick = null;
        cancelBtn.onclick = null;
    };

    confirmBtn.onclick = () => {
        cleanup();
        if (typeof onConfirm === 'function') onConfirm();
    };

    cancelBtn.onclick = () => {
        cleanup();
        if (typeof onCancel === 'function') onCancel();
    };
}

function confirmAction(event, message, onConfirm) {
    if (event) event.preventDefault();
    showConfirm(message, onConfirm);
}

function confirmDelete(event, url) {
    confirmAction(event, 'Are you sure you want to delete this item?', () => {
        window.location = url;
    });
}

function applyPageTransition(callback) {
    const main = document.getElementById('mainContent');
    if (!main) return callback();
    main.classList.add('fade-out');
    setTimeout(() => {
        callback();
        main.classList.remove('fade-out');
        main.classList.add('fade-in');
        setTimeout(() => main.classList.remove('fade-in'), 300);
    }, 180);
}

function applyRolePermissions() {
    if (userRole === 'viewer') {
        document.querySelectorAll('.role-restricted').forEach(el => el.classList.add('hidden'));
    }
    if (userRole !== 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden'));
    }
}

function initTableFilter() {
    document.querySelectorAll('[data-filter]').forEach(input => {
        const selector = input.dataset.filterTarget;
        const table = document.querySelector(selector);
        if (!table) return;
        input.addEventListener('input', () => {
            const query = input.value.trim().toLowerCase();
            table.querySelectorAll('tbody tr').forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = query === '' || text.includes(query) ? '' : 'none';
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('=== DOMContentLoaded triggered ===');
    console.log('__IS_SPA__:', window.__IS_SPA__);
    console.log('mainContent exists:', !!document.getElementById('mainContent'));
    applySettings(); // Apply all settings on initial load
    applyRolePermissions();
    initTableFilter();

    // Only run SPA navigation when we are on the dashboard shell
    if (window.__IS_SPA__) {
        console.log('SPA mode detected - auto-navigating to home');
        navigateTo('home');
    }
});

window.navigateTo = function(page) {
    console.log('navigateTo called with page:', page, '- current URL:', window.location.pathname);
    currentPage = page;
    applyPageTransition(() => {
        // After content is loaded, apply settings again to new charts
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
            case 'settings':
                content.innerHTML = `
                    <h1 class="text-2xl font-bold mb-4">Settings</h1>
                    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
                        <h2 class="text-xl font-semibold mb-4">Theme Settings</h2>
                        <div class="flex items-center justify-between mb-4">
                            <label for="darkModeToggle" class="text-gray-700 dark:text-gray-200">Dark Mode</label>
                            <label class="switch">
                                <input type="checkbox" id="darkModeToggle" onchange="window.toggleDarkMode()">
                                <span class="slider round"></span>
                            </label>
                        </div>
                        <div class="flex items-center justify-between mb-4">
                            <label for="themeSelector" class="text-gray-700 dark:text-gray-200 mr-2">Color Theme</label>
                            <select id="themeSelector" onchange="window.changeTheme(this.value)"
                                    class="p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white">
                                <option value="default">Default</option>
                                <option value="highcontrast">High Contrast</option>
                                <option value="dark">Dark</option>
                            </select>
                        </div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
                        <h2 class="text-xl font-semibold mb-4">Chart Settings</h2>
                        <div class="mb-4">
                            <label for="graphScaleSlider" class="text-gray-700 dark:text-gray-200 block mb-2">
                                Graph Scale: <span id="graphScaleValue">100%</span>
                            </label>
                            <input type="range" id="graphScaleSlider" min="50" max="150" value="100" step="5"
                                   oninput="window.updateGraphScale(this.value)"
                                   class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700">
                        </div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
                        <h2 class="text-xl font-semibold mb-4">Reset Settings</h2>
                        <button onclick="window.resetSettings()"
                                class="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600">
                            Reset to Defaults
                        </button>
                    </div>
                    <style>
                        .switch {
                            position: relative;
                            display: inline-block;
                            width: 40px;
                            height: 24px;
                        }
                        .switch input {
                            opacity: 0;
                            width: 0;
                            height: 0;
                        }
                        .slider {
                            position: absolute;
                            cursor: pointer;
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            background-color: #ccc;
                            -webkit-transition: .4s;
                            transition: .4s;
                        }
                        .slider:before {
                            position: absolute;
                            content: "";
                            height: 16px;
                            width: 16px;
                            left: 4px;
                            bottom: 4px;
                            background-color: white;
                            -webkit-transition: .4s;
                            transition: .4s;
                        }
                        input:checked + .slider {
                            background-color: #2196F3;
                        }
                        input:focus + .slider {
                            box-shadow: 0 0 1px #2196F3;
                        }
                        input:checked + .slider:before {
                            -webkit-transform: translateX(16px);
                            -ms-transform: translateX(16px);
                            transform: translateX(16px);
                        }
                        .slider.round {
                            border-radius: 24px;
                        }
                        .slider.round:before {
                            border-radius: 50%;
                        }
                    </style>
                `;
                break;
            case 'leads': renderLeads(); break;
            case 'suppliers-list': renderSuppliersList(); break;
            case 'subscriptions': renderSubscriptions(); break;
            case 'tickets': renderTickets(); break;
            case 'expenses': renderExpenses(); break;
        }
        applySettings(); // Apply settings to newly rendered content
    });
};

function applySettings() {
    // Apply theme settings
    const theme = localStorage.getItem('theme') || 'default';
    const darkMode = localStorage.getItem('darkMode') === 'true';
    const body = document.body;
    body.classList.remove('theme-highcontrast', 'dark');

    if (theme === 'highcontrast') {
        body.classList.add('theme-highcontrast');
    } else if (theme === 'dark') {
        body.classList.add('dark');
    } else if (darkMode) { // Only apply dark mode if theme is default
        body.classList.add('dark');
    }

    // Update theme selector on settings page
    const themeSelector = document.getElementById('themeSelector');
    if (themeSelector) {
        themeSelector.value = theme;
    }
    // Update dark mode toggle on settings page
    const darkModeIcon = document.getElementById('darkModeIcon');
    if (darkModeIcon) {
        darkModeIcon.textContent = body.classList.contains('dark') ? '☀️' : '🌙';
    }

    // Update chart colors if charts are present
    updateChartColors();
    updateChartSizes();

    // Apply sidebar state
    const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    const html = document.documentElement;
    if (sidebarCollapsed) {
        html.classList.add('sidebar-collapsed');
    } else {
        html.classList.remove('sidebar-collapsed');
    }
    const sidebarIcon = document.getElementById('sidebarIcon');
    if (sidebarIcon) {
        sidebarIcon.textContent = sidebarCollapsed ? '▶' : '◀';
    }
}

// Globally accessible theme change function
window.changeTheme = function(theme) {
    localStorage.setItem('theme', theme);
    // If a specific theme is chosen, override the dark mode toggle state
    if (theme === 'dark') {
        localStorage.setItem('darkMode', 'true');
    } else if (theme === 'highcontrast') {
        localStorage.setItem('darkMode', 'false'); // High contrast is not dark mode
    } else { // default
        localStorage.setItem('darkMode', 'false');
    }
    applySettings();
    showToast(`Theme changed to ${theme}!`, 'success');
    if (!window.__IS_SPA__) {
        setTimeout(() => location.reload(), 500);
    }
};

window.toggleDarkMode = function() {
    const isCurrentlyDark = document.body.classList.contains('dark');
    localStorage.setItem('darkMode', !isCurrentlyDark);
    // If dark mode is toggled, set theme to 'dark' or 'default' accordingly
    localStorage.setItem('theme', !isCurrentlyDark ? 'dark' : 'default');
    applySettings();
    showToast(`Dark mode ${!isCurrentlyDark ? 'enabled' : 'disabled'}!`, 'success');
    if (!window.__IS_SPA__) {
        setTimeout(() => location.reload(), 500);
    }
};
window.toggleSidebar = function() {
    const html = document.documentElement;
    const isCollapsed = html.classList.toggle('sidebar-collapsed');

    if (isCollapsed) {
        document.getElementById('sidebarIcon').textContent = '▶';
        localStorage.setItem('sidebarCollapsed', 'true');
    } else {
        document.getElementById('sidebarIcon').textContent = '◀';
        localStorage.setItem('sidebarCollapsed', 'false');
    }
};

function updateChartColors() {
    const colors = getChartColors();
    let colorIndex = 0;
    for (let chart of Object.values(charts)) {
        if (chart) {
            chart.data.datasets.forEach(ds => {
                if (Array.isArray(ds.backgroundColor)) {
                    ds.backgroundColor = ds.backgroundColor.map(() => colors[colorIndex++ % colors.length]);
                } else {
                    ds.backgroundColor = colors[colorIndex++ % colors.length];
                }
                if (ds.borderColor) {
                    if (Array.isArray(ds.borderColor)) {
                        ds.borderColor = ds.borderColor.map(() => colors[colorIndex++ % colors.length]);
                    } else {
                        ds.borderColor = colors[colorIndex++ % colors.length];
                    }
                }
            });
            chart.update();
        }
    }
}

window.updateGraphScale = function(value) {
    const scaleValue = parseInt(value);
    localStorage.setItem('graphScale', scaleValue);
    document.getElementById('graphScaleValue').textContent = `${scaleValue}%`;
    applySettings(); // Re-apply settings to update chart sizes
    showToast(`Graph scale set to ${scaleValue}%`, 'success');
    if (!window.__IS_SPA__) {
        setTimeout(() => location.reload(), 500);
    }
};

function updateChartSizes() {
    const scale = parseFloat(localStorage.getItem('graphScale')) || 100;
    document.querySelectorAll('.chart-container').forEach(container => {
        // Base height is 220px, apply scale to it
        const newHeight = (220 * scale / 100);
        container.style.height = `${newHeight}px`;
        container.style.maxHeight = `${newHeight}px`;
    });

    // If charts are already initialized, trigger a resize/update
    for (let chart of Object.values(charts)) {
        if (chart) {
            chart.resize(); // This should make Chart.js re-evaluate its size based on container
        }
    }
}
window.resetSettings = function() {
    localStorage.removeItem('darkMode');
    localStorage.removeItem('theme');
    localStorage.removeItem('graphScale');
    localStorage.removeItem('sidebarCollapsed');
    showToast('Settings reset to defaults! Loading...', 'info');
    setTimeout(() => location.reload(), 500);
};

function getChartColors() {
    const isDark = document.body.classList.contains('dark');
    return isDark ?
        ['#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#22d3ee'] :
        ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
}

function getChartOptions() {
    const isDark = document.body.classList.contains('dark');
    const textColor = isDark ? '#e2e8f0' : '#1f2937';
    const gridColor = isDark ? '#4a5568' : '#d1d5db';
    return {
        responsive: true, // Let Chart.js handle responsiveness within the container
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: textColor
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: textColor
                },
                grid: {
                    color: gridColor
                }
            },
            y: {
                ticks: {
                    color: textColor
                },
                grid: {
                    color: gridColor
                },
                beginAtZero: true
            }
        }
    };
}

window.toggleMobileMenu = function() {
    const menu = document.getElementById('mobileMenu');
    menu.classList.toggle('hidden');
};

async function renderHome() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const [leads, suppliers, subs, tickets] = await Promise.all([
            cachedApiCall('/api/leads'),
            cachedApiCall('/api/suppliers'),
            cachedApiCall('/api/subscriptions'),
            cachedApiCall('/api/tickets')
        ]);
        const leadsCount = leads.length;
        const activeSuppliers = suppliers.filter(s => s.status === 'active').length;
        const activeSubs = subs.filter(s => new Date(s.end_date) > new Date()).length;
        const openTickets = tickets.filter(t => t.status !== 'resolved').length;
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Dashboard Home</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Leads</h3>
                    <p class="text-3xl font-bold text-blue-500">${leadsCount}</p>
            </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Active Suppliers</h3>
                    <p class="text-3xl font-bold text-green-500">${activeSuppliers}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Active Subscriptions</h3>
                    <p class="text-3xl font-bold text-purple-500">${activeSubs}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Open Tickets</h3>
                    <p class="text-3xl font-bold text-red-500">${openTickets}</p>
            </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Data Overview</h3>
                <div>
                    <canvas id="homeChart"></canvas>
                </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.homeChart) charts.homeChart.destroy();
            const colors = getChartColors();
            charts.homeChart = new Chart(document.getElementById('homeChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Leads', 'Active Suppliers', 'Active Subs', 'Open Tickets'],
                    datasets: [{
                        data: [leadsCount, activeSuppliers, activeSubs, openTickets],
                        backgroundColor: colors.slice(0, 4)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        showError('Failed to load dashboard data. Please check your connection and try again.', content);
    }
}

async function renderOperational() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/operational');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Operational Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Leads Today</h3>
                    <p class="text-3xl font-bold text-blue-500">${data.leads_today}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Tickets Today</h3>
                    <p class="text-3xl font-bold text-green-500">${data.tickets_today}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">New Suppliers</h3>
                    <p class="text-3xl font-bold text-yellow-500">${data.suppliers_today}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Active Subs</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.active_subs}</p>
                </div>
            </div>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderTactical() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
        try {
        const res = await fetch('/api/dashboard/tactical');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Tactical Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Monthly Revenue</h3>
                    <p class="text-3xl font-bold text-green-500">₹${data.monthly_revenue}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Leads This Month</h3>
                    <p class="text-3xl font-bold text-blue-500">${data.leads_month}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Conversion Rate</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.conversion_rate}%</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Avg Resolution Time</h3>
                    <p class="text-3xl font-bold text-red-500">${data.avg_resolution_hours} hrs</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Lead Trends</h3>
                <div>
                    <canvas id="tacticalChart"></canvas>
                </div>
            </div>
        `;
        // After HTML is set, create chart
        setTimeout(() => {
            if (charts.tacticalChart) charts.tacticalChart.destroy();
            const colors = getChartColors();
            charts.tacticalChart = new Chart(document.getElementById('tacticalChart'), {
                type: 'line',
                data: {
                    labels: data.months,
                    datasets: [{
                        label: 'Leads',
                        data: data.lead_trend,
                        borderColor: colors[0],
                        backgroundColor: colors[0] + '20',
                        tension: 0.1
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
        } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
            console.error(error);
        }
    }

async function renderStrategic() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/strategic');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Strategic Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">YTD Revenue</h3>
                    <p class="text-3xl font-bold text-green-500">₹${data.ytd_revenue}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Active Suppliers</h3>
                    <p class="text-3xl font-bold text-blue-500">${data.total_active_suppliers}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Market Share</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.market_share}%</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Growth (YoY)</h3>
                    <p class="text-3xl font-bold text-red-500">${data.growth}%</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Revenue Distribution</h3>
                <div>
                    <canvas id="strategicChart"></canvas>
                </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.strategicChart) charts.strategicChart.destroy();
            const colors = getChartColors();
            charts.strategicChart = new Chart(document.getElementById('strategicChart'), {
                type: 'pie',
                data: {
                    labels: ['Product A', 'Product B', 'Product C', 'Others'],
                    datasets: [{
                        data: [40, 30, 20, 10],
                        backgroundColor: colors.slice(0, 4)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

// Placeholder for other dashboards - implement similarly
async function renderSales() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/sales');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Sales Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Revenue</h3>
                    <p class="text-3xl font-bold text-green-500">₹${data.total_revenue}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Monthly Sales</h3>
                    <p class="text-3xl font-bold text-blue-500">₹${data.monthly_sales}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Avg Deal Size</h3>
                    <p class="text-3xl font-bold text-purple-500">₹${data.avg_deal_size}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Conversion Rate</h3>
                    <p class="text-3xl font-bold text-red-500">${data.conversion_rate}%</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Revenue by Month</h3>
                <div>
                    <canvas id="salesChart"></canvas>
                </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.salesChart) charts.salesChart.destroy();
            const colors = getChartColors();
            charts.salesChart = new Chart(document.getElementById('salesChart'), {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Revenue (₹)',
                        data: [12000, 19000, 3000, 5000, 2000, 3000],
                        backgroundColor: colors[0]
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderMarketing() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/marketing');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Marketing Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Cost per Lead</h3>
                    <p class="text-3xl font-bold text-blue-500">₹${data.cost_per_lead.toFixed(2)}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Leads</h3>
                    <p class="text-3xl font-bold text-green-500">${data.total_leads}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Converted Leads</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.converted_leads}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Conversion Rate</h3>
                    <p class="text-3xl font-bold text-red-500">${data.conversion_rate}%</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Leads Over Time</h3>
                <div>
                    <canvas id="marketingChart"></canvas>
                </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.marketingChart) charts.marketingChart.destroy();
            const colors = getChartColors();
            charts.marketingChart = new Chart(document.getElementById('marketingChart'), {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Leads',
                        data: [12, 19, 3, 5, 2, 3],
                        borderColor: colors[0],
                        backgroundColor: colors[0] + '20',
                        tension: 0.1,
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderSupplier() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/supplier');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Supplier Management Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Active Suppliers</h3>
                    <p class="text-3xl font-bold text-green-500">${data.active_suppliers}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Inactive Suppliers</h3>
                    <p class="text-3xl font-bold text-yellow-500">${data.inactive_suppliers}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Churned Suppliers</h3>
                    <p class="text-3xl font-bold text-red-500">${data.churned_suppliers}</p>
                </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Suppliers</h3>
                    <p class="text-3xl font-bold text-blue-500">${data.total_suppliers}</p>
            </div>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Supplier Status Distribution</h3>
                <div>
                    <canvas id="supplierChart"></canvas>
                </div>
                </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.supplierChart) charts.supplierChart.destroy();
            const colors = getChartColors();
            charts.supplierChart = new Chart(document.getElementById('supplierChart'), {
                type: 'pie',
                data: {
                    labels: ['Active', 'Inactive', 'Churned'],
                    datasets: [{
                        data: [data.active_suppliers, data.inactive_suppliers, data.churned_suppliers],
                        backgroundColor: colors.slice(0, 3)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderSupport() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/support');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Support Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Avg Resolution Time</h3>
                    <p class="text-3xl font-bold text-blue-500">${data.avg_resolution_hours} hrs</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Resolved Tickets</h3>
                    <p class="text-3xl font-bold text-green-500">${data.resolved_tickets}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Tickets</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.total_tickets}</p>
                </div>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Ticket Status</h3>
                <div>
                    <canvas id="supportChart"></canvas>
                </div>
                </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.supportChart) charts.supportChart.destroy();
            const colors = getChartColors();
            charts.supportChart = new Chart(document.getElementById('supportChart'), {
                type: 'bar',
                data: {
                    labels: ['Resolved', 'Total'],
                    datasets: [{
                        label: 'Tickets',
                        data: [data.resolved_tickets, data.total_tickets],
                        backgroundColor: colors.slice(0, 2)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderFinancial() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/financial');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Financial Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Revenue</h3>
                    <p class="text-3xl font-bold text-green-500">₹${data.total_revenue}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Expenses</h3>
                    <p class="text-3xl font-bold text-red-500">₹${data.total_expenses}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Net Profit</h3>
                    <p class="text-3xl font-bold text-blue-500">₹${data.net_profit}</p>
                </div>
                </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Revenue vs Expenses</h3>
                <div>
                    <canvas id="financialChart"></canvas>
            </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.financialChart) charts.financialChart.destroy();
            const colors = getChartColors();
            charts.financialChart = new Chart(document.getElementById('financialChart'), {
                type: 'bar',
                data: {
                    labels: ['Revenue', 'Expenses', 'Profit'],
                    datasets: [{
                        label: 'Amount (₹)',
                        data: [data.total_revenue, data.total_expenses, data.net_profit],
                        backgroundColor: colors.slice(0, 3)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderOperations() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/operations');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Operations Dashboard</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Avg Uptime</h3>
                    <p class="text-3xl font-bold text-green-500">${data.avg_uptime}%</p>
            </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Total Downtime</h3>
                    <p class="text-3xl font-bold text-red-500">${data.total_downtime_hours} hrs</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Uptime vs Downtime</h3>
                <div>
                    <canvas id="operationsChart"></canvas>
            </div>
            </div>
        `;
        setTimeout(() => {
            if (charts.operationsChart) charts.operationsChart.destroy();
            const colors = getChartColors();
            charts.operationsChart = new Chart(document.getElementById('operationsChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Uptime', 'Downtime'],
                    datasets: [{
                        data: [data.avg_uptime, 100 - data.avg_uptime],
                        backgroundColor: colors.slice(0, 2)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderDSS() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/dss');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">DSS Forecast</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Forecast Revenue</h3>
                    <p class="text-3xl font-bold text-blue-500">₹${data.forecast_revenue}</p>
            </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Growth Rate</h3>
                    <p class="text-3xl font-bold text-green-500">${data.growth_rate}%</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Risk Level</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.risk_level}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Confidence</h3>
                    <p class="text-3xl font-bold text-red-500">${data.confidence}%</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Forecast Breakdown</h3>
                <div>
                    <canvas id="dssChart"></canvas>
                </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.dssChart) charts.dssChart.destroy();
            const colors = getChartColors();
            charts.dssChart = new Chart(document.getElementById('dssChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                    datasets: [{
                        data: [25, 30, 25, 20],
                        backgroundColor: colors.slice(0, 4)
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderEIS() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/dashboard/eis');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Executive Information System</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">YTD Revenue</h3>
                    <p class="text-3xl font-bold text-green-500">₹${data.ytd_revenue}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Active Suppliers</h3>
                    <p class="text-3xl font-bold text-blue-500">${data.total_active_suppliers}</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Market Share</h3>
                    <p class="text-3xl font-bold text-purple-500">${data.market_share}%</p>
                </div>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold">Growth (YoY)</h3>
                    <p class="text-3xl font-bold text-red-500">${data.growth}%</p>
                </div>
            </div>
            <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow chart-container">
                <h3 class="text-lg font-semibold mb-2">Revenue Trend</h3>
                <div>
                    <canvas id="eisChart"></canvas>
                </div>
            </div>
        `;
        // Create chart
        setTimeout(() => {
            if (charts.eisChart) charts.eisChart.destroy();
            const colors = getChartColors();
            charts.eisChart = new Chart(document.getElementById('eisChart'), {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                    datasets: [{
                        label: 'Revenue (₹)',
                        data: [12000, 15000, 18000, 22000, 25000, 28000, 30000, 32000, 35000, 38000, 40000, 42000],
                        borderColor: colors[0],
                        backgroundColor: colors[0] + '20',
                        tension: 0.1,
                    }]
                },
                options: getChartOptions()
            });
        }, 100);
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

async function renderLeads() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
        try {
        const leads = await apiCall('/api/leads');
        if (!leads || leads.length === 0) {
            content.innerHTML = `
                <h1 class="text-2xl font-bold mb-4">Manage Leads</h1>
                <div class="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">No leads found. Use the button below to add one.</div>
                <button onclick="showAddLeadForm()" class="mt-4 bg-green-500 text-white px-4 py-2 rounded">Add First Lead</button>
            `;
            return;
        }
        let tableRows = leads.map(lead => `
            <tr>
                <td class="border px-4 py-2">${lead.buyer_name}</td>
                <td class="border px-4 py-2">${lead.source}</td>
                <td class="border px-4 py-2">${new Date(lead.date_generated).toLocaleDateString()}</td>
                <td class="border px-4 py-2">${lead.converted ? 'Yes' : 'No'}</td>
                <td class="border px-4 py-2">
                    <button onclick="editLead(${lead.id})" class="bg-blue-500 text-white px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteLead(${lead.id})" class="bg-red-500 text-white px-2 py-1 rounded ml-2">Delete</button>
                </td>
            </tr>
        `).join('');
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Manage Leads</h1>
            <button onclick="showAddLeadForm()" class="bg-green-500 text-white px-4 py-2 rounded mb-4">Add New Lead</button>
            <div id="leadForm" class="hidden mb-4">
                <form onsubmit="addLead(event)">
                    <input type="text" id="buyer_name" placeholder="Buyer Name" required class="border p-2 mr-2">
                    <input type="text" id="buyer_contact" placeholder="Buyer Contact" required class="border p-2 mr-2">
                    <select id="source" class="border p-2 mr-2">
                        <option value="Website">Website</option>
                        <option value="Call">Call</option>
                        <option value="Email">Email</option>
                    </select>
                    <input type="text" id="campaign" placeholder="Campaign" class="border p-2 mr-2">
                    <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded">Add Lead</button>
                    <button type="button" onclick="hideAddLeadForm()" class="bg-gray-500 text-white px-4 py-2 rounded ml-2">Cancel</button>
                </form>
            </div>
            <table class="table-auto w-full bg-white dark:bg-gray-800">
                <thead>
                    <tr>
                        <th class="border px-4 py-2">Buyer Name</th>
                        <th class="border px-4 py-2">Source</th>
                        <th class="border px-4 py-2">Date Generated</th>
                        <th class="border px-4 py-2">Converted</th>
                        <th class="border px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        `;
        } catch (error) {
        showError('Failed to load leads. Please try again.', content);
        }
    }

window.showAddLeadForm = function() {
    document.getElementById('leadForm').classList.remove('hidden');
};

window.hideAddLeadForm = function() {
    document.getElementById('leadForm').classList.add('hidden');
};

window.addLead = async function(event) {
    event.preventDefault();
    const data = {
        buyer_name: document.getElementById('buyer_name').value,
        buyer_contact: document.getElementById('buyer_contact').value,
        source: document.getElementById('source').value,
        campaign: document.getElementById('campaign').value
    };
    try {
        const res = await fetch('/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            invalidateApiCache('/api/leads');
            showToast('Lead added successfully', 'success'); // Changed to showToast
            hideAddLeadForm();
            renderLeads();
        } else {
            showToast('Error adding lead', 'error'); // Changed to showToast
        }
    } catch (error) {
        console.error(error);
        showToast('Error adding lead', 'error'); // Changed to showToast
    }
};

window.editLead = function(id) {
    // Implement edit form
    showToast('Edit functionality coming soon for lead ' + id, 'info'); // Changed to showToast
};

window.deleteLead = async function(id) {
    if (confirm('Are you sure you want to delete this lead?')) {
        try {
            const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
            if (res.ok) {
                invalidateApiCache('/api/leads');
                showToast('Lead deleted', 'success'); // Changed to showToast
                renderLeads();
            } else {
                showToast('Error deleting lead', 'error'); // Changed to showToast
            }
        } catch (error) {
            console.error(error);
            showToast('Error deleting lead', 'error'); // Changed to showToast
        }
    }
};

// Placeholder for other CRUD
async function renderSuppliersList() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const suppliers = await apiCall('/api/suppliers');
        if (!suppliers || suppliers.length === 0) {
            content.innerHTML = `
                <h1 class="text-2xl font-bold mb-4">Manage Suppliers</h1>
                <div class="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">No suppliers found. Use the button below to add one.</div>
                <button onclick="showAddSupplierForm()" class="mt-4 bg-green-500 text-white px-4 py-2 rounded">Add First Supplier</button>
            `;
            return;
        }
        let tableRows = suppliers.map(supplier => `
            <tr>
                <td class="border px-4 py-2">${supplier.company_name}</td>
                <td class="border px-4 py-2">${supplier.region}</td>
                <td class="border px-4 py-2">${supplier.status}</td>
                <td class="border px-4 py-2">${supplier.rating}</td>
                <td class="border px-4 py-2">
                    <button onclick="editSupplier(${supplier.id})" class="bg-blue-500 text-white px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteSupplier(${supplier.id})" class="bg-red-500 text-white px-2 py-1 rounded ml-2">Delete</button>
                </td>
            </tr>
        `).join('');
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Manage Suppliers</h1>
            <button onclick="showAddSupplierForm()" class="bg-green-500 text-white px-4 py-2 rounded mb-4">Add New Supplier</button>
            <div id="supplierForm" class="hidden mb-4">
                <form onsubmit="addSupplier(event)">
                    <input type="text" id="company_name" placeholder="Company Name" required class="border p-2 mr-2">
                    <input type="text" id="region" placeholder="Region" required class="border p-2 mr-2">
                    <select id="status" class="border p-2 mr-2">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="churned">Churned</option>
                    </select>
                    <input type="number" id="rating" placeholder="Rating" step="0.1" min="0" max="5" class="border p-2 mr-2">
                    <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded">Add Supplier</button>
                    <button type="button" onclick="hideAddSupplierForm()" class="bg-gray-500 text-white px-4 py-2 rounded ml-2">Cancel</button>
                </form>
            </div>
            <table class="table-auto w-full bg-white dark:bg-gray-800">
                <thead>
                    <tr>
                        <th class="border px-4 py-2">Company Name</th>
                        <th class="border px-4 py-2">Region</th>
                        <th class="border px-4 py-2">Status</th>
                        <th class="border px-4 py-2">Rating</th>
                        <th class="border px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

window.showAddSupplierForm = function() {
    document.getElementById('supplierForm').classList.remove('hidden');
};

window.hideAddSupplierForm = function() {
    document.getElementById('supplierForm').classList.add('hidden');
};

window.addSupplier = async function(event) {
    event.preventDefault();
    const data = {
        company_name: document.getElementById('company_name').value,
        region: document.getElementById('region').value,
        status: document.getElementById('status').value,
        rating: parseFloat(document.getElementById('rating').value) || null
    };
    try {
        const res = await fetch('/api/suppliers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            invalidateApiCache('/api/suppliers');
            showToast('Supplier added successfully', 'success'); // Changed to showToast
            hideAddSupplierForm();
            renderSuppliersList();
        } else {
            showToast('Error adding supplier', 'error'); // Changed to showToast
        }
    } catch (error) {
        console.error(error);
        showToast('Error adding supplier', 'error'); // Changed to showToast
    }
};

window.editSupplier = function(id) {
    showToast('Edit functionality coming soon for supplier ' + id, 'info'); // Changed to showToast
};

window.deleteSupplier = async function(id) {
    if (confirm('Are you sure you want to delete this supplier?')) {
        try {
            const res = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
            if (res.ok) {
                invalidateApiCache('/api/suppliers');
                showToast('Supplier deleted', 'success'); // Changed to showToast
                renderSuppliersList();
            } else {
                showToast('Error deleting supplier', 'error'); // Changed to showToast
            }
        } catch (error) {
            console.error(error);
            showToast('Error deleting supplier', 'error'); // Changed to showToast
        }
    }
};

async function renderSubscriptions() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/subscriptions');
        if (!res.ok) throw new Error('API error');
        const subscriptions = await res.json();
        let tableRows = subscriptions.map(sub => `
            <tr>
                <td class="border px-4 py-2">${sub.supplier_id}</td>
                <td class="border px-4 py-2">${sub.plan_type}</td>
                <td class="border px-4 py-2">₹${sub.amount}</td>
                <td class="border px-4 py-2">${new Date(sub.start_date).toLocaleDateString()}</td>
                <td class="border px-4 py-2">${new Date(sub.end_date).toLocaleDateString()}</td>
                <td class="border px-4 py-2">${sub.sales_rep_id || 'N/A'}</td>
                <td class="border px-4 py-2">
                    <button onclick="editSubscription(${sub.id})" class="bg-blue-500 text-white px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteSubscription(${sub.id})" class="bg-red-500 text-white px-2 py-1 rounded ml-2">Delete</button>
                </td>
            </tr>
        `).join('');
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Manage Subscriptions</h1>
            <button onclick="showAddSubscriptionForm()" class="bg-green-500 text-white px-4 py-2 rounded mb-4">Add New Subscription</button>
            <div id="subscriptionForm" class="hidden mb-4">
                <form onsubmit="addSubscription(event)">
                    <input type="number" id="supplier_id" placeholder="Supplier ID" required class="border p-2 mr-2">
                    <select id="plan_type" class="border p-2 mr-2">
                        <option value="Basic">Basic</option>
                        <option value="Premium">Premium</option>
                        <option value="Enterprise">Enterprise</option>
                    </select>
                    <input type="number" id="amount" placeholder="Amount" required class="border p-2 mr-2">
                    <input type="date" id="start_date" required class="border p-2 mr-2">
                    <input type="date" id="end_date" required class="border p-2 mr-2">
                    <input type="number" id="sales_rep_id" placeholder="Sales Rep ID" class="border p-2 mr-2">
                    <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded">Add Subscription</button>
                    <button type="button" onclick="hideAddSubscriptionForm()" class="bg-gray-500 text-white px-4 py-2 rounded ml-2">Cancel</button>
                </form>
            </div>
            <table class="table-auto w-full bg-white dark:bg-gray-800">
                <thead>
                    <tr>
                        <th class="border px-4 py-2">Supplier ID</th>
                        <th class="border px-4 py-2">Plan Type</th>
                        <th class="border px-4 py-2">Amount</th>
                        <th class="border px-4 py-2">Start Date</th>
                        <th class="border px-4 py-2">End Date</th>
                        <th class="border px-4 py-2">Sales Rep</th>
                        <th class="border px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

window.showAddSubscriptionForm = function() {
    document.getElementById('subscriptionForm').classList.remove('hidden');
};

window.hideAddSubscriptionForm = function() {
    document.getElementById('subscriptionForm').classList.add('hidden');
};

window.addSubscription = async function(event) {
    event.preventDefault();
    const data = {
        supplier_id: parseInt(document.getElementById('supplier_id').value),
        plan_type: document.getElementById('plan_type').value,
        amount: parseFloat(document.getElementById('amount').value),
        start_date: document.getElementById('start_date').value,
        end_date: document.getElementById('end_date').value,
        sales_rep_id: parseInt(document.getElementById('sales_rep_id').value) || null
    };
    try {
        const res = await fetch('/api/subscriptions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showToast('Subscription added successfully', 'success'); // Changed to showToast
            hideAddSubscriptionForm();
            renderSubscriptions();
        } else {
            showToast('Error adding subscription', 'error'); // Changed to showToast
        }
    } catch (error) {
        console.error(error);
        showToast('Error adding subscription', 'error'); // Changed to showToast
    }
};

window.editSubscription = function(id) {
    showToast('Edit functionality coming soon for subscription ' + id, 'info'); // Changed to showToast
};

window.deleteSubscription = async function(id) {
    if (confirm('Are you sure you want to delete this subscription?')) {
        try {
            const res = await fetch(`/api/subscriptions/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast('Subscription deleted', 'success'); // Changed to showToast
                renderSubscriptions();
            } else {
                showToast('Error deleting subscription', 'error'); // Changed to showToast
            }
        } catch (error) {
            console.error(error);
            showToast('Error deleting subscription', 'error'); // Changed to showToast
        }
    }
};

async function renderTickets() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/tickets');
        if (!res.ok) throw new Error('API error');
        const tickets = await res.json();
        let tableRows = tickets.map(ticket => `
            <tr>
                <td class="border px-4 py-2">${ticket.buyer_name}</td>
                <td class="border px-4 py-2">${ticket.issue_category}</td>
                <td class="border px-4 py-2">${ticket.status}</td>
                <td class="border px-4 py-2">${ticket.satisfaction_score || 'N/A'}</td>
                <td class="border px-4 py-2">
                    <button onclick="editTicket(${ticket.id})" class="bg-blue-500 text-white px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteTicket(${ticket.id})" class="bg-red-500 text-white px-2 py-1 rounded ml-2">Delete</button>
                </td>
            </tr>
        `).join('');
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Manage Tickets</h1>
            <button onclick="showAddTicketForm()" class="bg-green-500 text-white px-4 py-2 rounded mb-4">Add New Ticket</button>
            <div id="ticketForm" class="hidden mb-4">
                <form onsubmit="addTicket(event)">
                    <input type="text" id="buyer_name" placeholder="Buyer Name" required class="border p-2 mr-2">
                    <select id="issue_category" class="border p-2 mr-2">
                        <option value="Technical">Technical</option>
                        <option value="Billing">Billing</option>
                        <option value="General">General</option>
                    </select>
                    <select id="status" class="border p-2 mr-2">
                        <option value="open">Open</option>
                        <option value="resolved">Resolved</option>
                        <option value="pending">Pending</option>
                    </select>
                    <input type="number" id="satisfaction_score" placeholder="Satisfaction Score" min="1" max="5" class="border p-2 mr-2">
                    <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded">Add Ticket</button>
                    <button type="button" onclick="hideAddTicketForm()" class="bg-gray-500 text-white px-4 py-2 rounded ml-2">Cancel</button>
                </form>
            </div>
            <table class="table-auto w-full bg-white dark:bg-gray-800">
                <thead>
                    <tr>
                        <th class="border px-4 py-2">Buyer Name</th>
                        <th class="border px-4 py-2">Issue Category</th>
                        <th class="border px-4 py-2">Status</th>
                        <th class="border px-4 py-2">Satisfaction</th>
                        <th class="border px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

window.showAddTicketForm = function() {
    document.getElementById('ticketForm').classList.remove('hidden');
};

window.hideAddTicketForm = function() {
    document.getElementById('ticketForm').classList.add('hidden');
};

window.addTicket = async function(event) {
    event.preventDefault();
    const data = {
        buyer_name: document.getElementById('buyer_name').value,
        issue_category: document.getElementById('issue_category').value,
        status: document.getElementById('status').value,
        satisfaction_score: parseInt(document.getElementById('satisfaction_score').value) || null
    };
    try {
        const res = await fetch('/api/tickets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showToast('Ticket added successfully', 'success'); // Changed to showToast
            hideAddTicketForm();
            renderTickets();
        } else {
            showToast('Error adding ticket', 'error'); // Changed to showToast
        }
    } catch (error) {
        console.error(error);
        showToast('Error adding ticket', 'error'); // Changed to showToast
    }
};

window.editTicket = function(id) {
    showToast('Edit functionality coming soon for ticket ' + id, 'info'); // Changed to showToast
};

window.deleteTicket = async function(id) {
    if (confirm('Are you sure you want to delete this ticket?')) {
        try {
            const res = await fetch(`/api/tickets/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast('Ticket deleted', 'success'); // Changed to showToast
                renderTickets();
            } else {
                showToast('Error deleting ticket', 'error'); // Changed to showToast
            }
        } catch (error) {
            console.error(error);
            showToast('Error deleting ticket', 'error'); // Changed to showToast
        }
    }
};

async function renderExpenses() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="flex justify-center items-center h-64"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>';
    try {
        const res = await fetch('/api/expenses');
        if (!res.ok) throw new Error('API error');
        const expenses = await res.json();
        let tableRows = expenses.map(expense => `
            <tr>
                <td class="border px-4 py-2">${expense.category}</td>
                <td class="border px-4 py-2">₹${expense.amount}</td>
                <td class="border px-4 py-2">${new Date(expense.date).toLocaleDateString()}</td>
                <td class="border px-4 py-2">${expense.description}</td>
                <td class="border px-4 py-2">
                    <button onclick="editExpense(${expense.id})" class="bg-blue-500 text-white px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteExpense(${expense.id})" class="bg-red-500 text-white px-2 py-1 rounded ml-2">Delete</button>
                </td>
            </tr>
        `).join('');
        content.innerHTML = `
            <h1 class="text-2xl font-bold mb-4">Manage Expenses</h1>
            <button onclick="showAddExpenseForm()" class="bg-green-500 text-white px-4 py-2 rounded mb-4">Add New Expense</button>
            <div id="expenseForm" class="hidden mb-4">
                <form onsubmit="addExpense(event)">
                    <select id="category" class="border p-2 mr-2">
                        <option value="Marketing">Marketing</option>
                        <option value="Operations">Operations</option>
                        <option value="Support">Support</option>
                        <option value="Other">Other</option>
                    </select>
                    <input type="number" id="amount" placeholder="Amount" required class="border p-2 mr-2">
                    <input type="date" id="date" required class="border p-2 mr-2">
                    <input type="text" id="description" placeholder="Description" class="border p-2 mr-2">
                    <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded">Add Expense</button>
                    <button type="button" onclick="hideAddExpenseForm()" class="bg-gray-500 text-white px-4 py-2 rounded ml-2">Cancel</button>
                </form>
            </div>
            <table class="table-auto w-full bg-white dark:bg-gray-800">
                <thead>
                    <tr>
                        <th class="border px-4 py-2">Category</th>
                        <th class="border px-4 py-2">Amount</th>
                        <th class="border px-4 py-2">Date</th>
                        <th class="border px-4 py-2">Description</th>
                        <th class="border px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-red-500 p-4">Error loading data. Please try again.</div>';
        console.error(error);
    }
}

window.showAddExpenseForm = function() {
    document.getElementById('expenseForm').classList.remove('hidden');
};

window.hideAddExpenseForm = function() {
    document.getElementById('expenseForm').classList.add('hidden');
};

window.addExpense = async function(event) {
    event.preventDefault();
    const data = {
        category: document.getElementById('category').value,
        amount: parseFloat(document.getElementById('amount').value),
        date: document.getElementById('date').value,
        description: document.getElementById('description').value
    };
    try {
        const res = await fetch('/api/expenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showToast('Expense added successfully', 'success'); // Changed to showToast
            hideAddExpenseForm();
            renderExpenses();
        } else {
            showToast('Error adding expense', 'error'); // Changed to showToast
        }
    } catch (error) {
        console.error(error);
        showToast('Error adding expense', 'error'); // Changed to showToast
    }
};

window.editExpense = function(id) {
    showToast('Edit functionality coming soon for expense ' + id, 'info'); // Changed to showToast
};

window.deleteExpense = async function(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        try {
            const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast('Expense deleted', 'success'); // Changed to showToast
                renderExpenses();
            } else {
                showToast('Error deleting expense', 'error'); // Changed to showToast
            }
        } catch (error) {
            console.error(error);
            showToast('Error deleting expense', 'error'); // Changed to showToast
        }
    }
};

