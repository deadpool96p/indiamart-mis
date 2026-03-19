import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

export interface KPIDef {
  key: string;
  label: string;
  format?: 'currency' | 'number' | 'percent';
  icon?: string;
}

export interface ChartDef {
  title: string;
  type: 'line' | 'bar' | 'doughnut' | 'pie';
  labelsKey: string;
  datasets: { label: string; dataKey: string; backgroundColor?: string; borderColor?: string }[];
  format?: 'currency' | 'number' | 'percent';
}

interface GenericDashboardProps {
  title: string;
  fetchUrl: string;
  kpis: KPIDef[];
  charts: ChartDef[];
}

const colors = [
  '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#3B82F6', '#EC4899', '#14B8A6'
];

export const GenericDashboard: React.FC<GenericDashboardProps> = ({ title, fetchUrl, kpis, charts }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { theme, graphScale } = useTheme();

  // High contrast alternate palette
  const hcColors = ['#FFFF00', '#00FFFF', '#FF00FF', '#00FF00', '#FF3300', '#FFFFFF', '#00BFFF', '#FFD700'];
  const oceanColors = ['#0ea5e9', '#0284c7', '#38bdf8', '#0369a1', '#7dd3fc', '#0c4a6e', '#bae6fd', '#075985'];
  const forestColors = ['#16a34a', '#15803d', '#4ade80', '#166534', '#86efac', '#14532d', '#bbf7d0', '#10b981'];
  const sunsetColors = ['#f59e0b', '#d97706', '#fbbf24', '#b45309', '#fcd34d', '#78350f', '#fde68a', '#fb923c'];
  const lavenderColors = ['#8b5cf6', '#7c3aed', '#a78bfa', '#6d28d9', '#c4b5fd', '#4c1d95', '#ddd6fe', '#c084fc'];
  
  const getActiveColors = () => {
    if (theme === 'highcontrast') return hcColors;
    if (theme === 'ocean') return oceanColors;
    if (theme === 'forest') return forestColors;
    if (theme === 'sunset') return sunsetColors;
    if (theme === 'lavender') return lavenderColors;
    return colors;
  };
  const activeColors = getActiveColors();

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(fetchUrl, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        });
        const json = await res.json();
        setData(json);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [fetchUrl]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 dark:bg-gray-700/50 rounded w-1/3 mb-6"></div>
        {kpis.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {kpis.map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 h-32 flex flex-col justify-between">
                <div className="h-4 bg-gray-200 dark:bg-gray-700/50 rounded w-1/2"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700/50 rounded w-1/3 mt-4"></div>
              </div>
            ))}
          </div>
        )}
        {charts.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {charts.map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-80">
                <div className="h-6 bg-gray-200 dark:bg-gray-700/50 rounded w-1/3 mb-4"></div>
                <div className="flex-1 bg-gray-100 dark:bg-gray-700/50 rounded-lg"></div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  if (!data) return <div className="p-8 text-center text-red-500">Failed to load {title} data.</div>;

  const formatValue = (val: number, format?: string) => {
    if (format === 'currency') return formatCurrency(val);
    if (format === 'percent') return formatPercent(val);
    if (format === 'number') return formatNumber(val);
    return val?.toLocaleString() || '0';
  };

  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{title}</h1>

      {kpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, idx) => (
            <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col justify-between hover:-translate-y-1 transition-transform">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.label}</h3>
                {kpi.icon && <span className="text-2xl">{kpi.icon}</span>}
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatValue(data[kpi.key], kpi.format)}
              </p>
            </div>
          ))}
        </div>
      )}

      {charts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {charts.map((chart, idx) => {
            let labels: string[] = [];
            let datasetsData: any[] = [];

            const isDirectArrays = Array.isArray(data[chart.labelsKey]);

            if (isDirectArrays) {
              labels = data[chart.labelsKey] || [];
              datasetsData = chart.datasets.map((ds, i) => {
                const isDefault = theme === 'default' || theme === 'dark';
                const colorIdx = i % activeColors.length;
                const baseColor = isDefault ? (ds.borderColor || activeColors[colorIdx]) : activeColors[colorIdx];
                const bgColor = isDefault ? (ds.backgroundColor || baseColor + '80') : baseColor + '80';
                
                return {
                  label: ds.label,
                  data: data[ds.dataKey] || [],
                  backgroundColor: theme === 'highcontrast' ? baseColor : bgColor,
                  borderColor: baseColor,
                  borderWidth: 2,
                  fill: chart.type === 'line' ? false : true
                };
              });
            } else {
              const extract = (path: string) => {
                const [arrKey, propKey] = path.split('.');
                const arr = data[arrKey] || [];
                return arr.map((item: any) => item[propKey]);
              };

              if (chart.labelsKey.includes('.')) {
                labels = extract(chart.labelsKey);
                datasetsData = chart.datasets.map((ds) => {
                  const isDefault = theme === 'default' || theme === 'dark';
                  // In a pie chart, ds.backgroundColor might be undefined, meaning it should use the array.
                  return {
                    label: ds.label,
                    data: extract(ds.dataKey),
                    backgroundColor: theme === 'highcontrast' ? activeColors : (isDefault && ds.backgroundColor ? ds.backgroundColor : activeColors.map(c => c + '80')),
                    borderColor: theme === 'highcontrast' ? '#000000' : (isDefault && ds.borderColor ? ds.borderColor : activeColors),
                    borderWidth: chart.type === 'doughnut' || chart.type === 'pie' ? 1 : 2
                  };
                });
              }
            }

            const chartData = { labels, datasets: datasetsData };
            const chartOptions: any = { 
              responsive: true, 
              maintainAspectRatio: false,
              plugins: {
                tooltip: {
                  callbacks: {
                    label: function(context: any) {
                      let label = context.dataset.label || '';
                      if (label) label += ': ';
                      const val = context.parsed.y !== undefined ? context.parsed.y : context.parsed;
                      if (chart.format === 'currency') {
                        label += formatCurrency(val);
                      } else if (chart.format === 'percent') {
                        label += formatPercent(val);
                      } else {
                        label += formatNumber(val);
                      }
                      return label;
                    }
                  }
                },
                legend: {
                  labels: { color: theme === 'highcontrast' ? '#FFFF00' : undefined }
                }
              },
              scales: (chart.type === 'line' || chart.type === 'bar') ? {
                y: {
                  ticks: {
                    color: theme === 'highcontrast' ? '#FFFF00' : undefined,
                    callback: function(value: any) {
                      if (chart.format === 'currency') return formatCurrency(value);
                      if (chart.format === 'percent') return formatPercent(value);
                      return formatNumber(value);
                    }
                  },
                  grid: { color: theme === 'highcontrast' ? '#444' : undefined }
                },
                x: {
                  ticks: { color: theme === 'highcontrast' ? '#FFFF00' : undefined },
                  grid: { color: theme === 'highcontrast' ? '#444' : undefined }
                }
              } : undefined
            };

            return (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col" style={{ height: `${(graphScale / 100) * 384}px` }}>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{chart.title}</h3>
                <div className="flex-1 relative">
                  {chart.type === 'line' && <Line data={chartData} options={chartOptions} />}
                  {chart.type === 'bar' && <Bar data={chartData} options={chartOptions} />}
                  {chart.type === 'doughnut' && <Doughnut data={chartData} options={{ ...chartOptions, maintainAspectRatio: false }} />}
                  {chart.type === 'pie' && <Pie data={chartData} options={{ ...chartOptions, maintainAspectRatio: false }} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
