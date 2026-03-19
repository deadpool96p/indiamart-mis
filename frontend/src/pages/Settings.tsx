import React from 'react';
import { useTheme } from '../context/ThemeContext';

export const SettingsPage: React.FC = () => {
  const { theme, darkMode, graphScale, setTheme, setDarkMode, setGraphScale } = useTheme();

  const handleReset = () => {
    setTheme('default');
    setDarkMode(false);
    setGraphScale(100);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white dark:bg-[#2d3748] rounded-xl shadow-lg transition-colors">
      <h1 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Settings</h1>
      
      <div className="space-y-8">
        {/* Theme Selector */}
        <div className="border-b dark:border-gray-700 pb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Appearance</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 font-medium">Theme Color</label>
                <p className="text-sm text-gray-500 dark:text-gray-400">Select your preferred color styling.</p>
              </div>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="block w-48 rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 bg-white dark:bg-gray-800 dark:text-white"
              >
                <option value="default">Default</option>
                <option value="dark">Dark Mode</option>
                <option value="highcontrast">High Contrast</option>
                <option value="ocean">🌊 Ocean Breeze</option>
                <option value="forest">🌲 Forest Glade</option>
                <option value="sunset">🌅 Sunset Warm</option>
                <option value="lavender">💜 Lavender Mist</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <div className="border-b dark:border-gray-700 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Dark Mode</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Toggle dark mode on or off. Overridden if 'Dark' theme is selected.</p>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              disabled={theme === 'dark'}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                darkMode || theme === 'dark' ? 'bg-indigo-600' : 'bg-gray-200'
              } ${theme === 'dark' ? 'opacity-50 cursor-not-allowed' : ''}`}
              role="switch"
              aria-checked={darkMode || theme === 'dark'}
            >
              <span className="sr-only">Use setting</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  darkMode || theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Graph Scaling Slider */}
        <div className="border-b dark:border-gray-700 pb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Graph Scaling</h2>
          <div className="space-y-4">
            <div>
              <label className="flex justify-between text-gray-700 dark:text-gray-300 font-medium mb-2">
                <span>Chart Height Scale</span>
                <span>{graphScale}%</span>
              </label>
              <input
                type="range"
                min="50"
                max="150"
                step="5"
                value={graphScale}
                onChange={(e) => setGraphScale(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Adjust the percentage height of charts in dashboards.</p>
            </div>
          </div>
        </div>

        {/* Reset */}
        <div className="pt-4 flex justify-end">
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition"
          >
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
