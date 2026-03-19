import React from 'react';

export const About: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 fade-in">
      {/* Hero Section */}
      <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-900 to-indigo-800 p-8 sm:p-16 text-white text-center relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 flex items-center justify-center gap-3">
               IndiaMART MIS
            </h1>
            <p className="text-xl sm:text-2xl text-indigo-200 font-medium mb-2">"Making business easy"</p>
            <p className="text-md sm:text-lg text-indigo-100/80 max-w-3xl mx-auto mt-4 leading-relaxed">
              India's largest online B2B marketplace, connecting buyers with suppliers. Founded in 1999 and headquartered in Noida, Uttar Pradesh, IndiaMART serves as a powerful discovery and lead generation engine across 56 industries.
            </p>
          </div>
          <div className="absolute top-0 left-0 w-full h-full opacity-5 bg-[url('/static/images/logo.png')] bg-contain bg-center bg-no-repeat bg-origin-content p-12 mix-blend-overlay"></div>
        </div>
      </div>

      {/* Key Statistics Grid */}
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white px-2">Key Statistics (FY 24-25)</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
         {[
           { label: 'Registered Sellers', value: '86+ Lakh', icon: '🏢' },
           { label: 'Registered Buyers', value: '21.9+ Crore', icon: '👥' },
           { label: 'Product Listings', value: '12.4+ Crore', icon: '📦' },
           { label: 'Product Categories', value: '98,000+', icon: '📑' },
           { label: 'Industries Served', value: '56', icon: '🏭' },
           { label: 'Employees', value: '5,000+', icon: '💼' },
           { label: 'Paying Suppliers', value: '185,000+', icon: '⭐' },
           { label: 'Years of Trust', value: '25+', icon: '🏆' },
         ].map((stat, idx) => (
           <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center text-center hover:shadow-md transition-shadow">
             <div className="text-3xl mb-3">{stat.icon}</div>
             <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{stat.value}</div>
             <div className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-1">{stat.label}</div>
           </div>
         ))}
      </div>

      {/* Business Model */}
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mx-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Business Model & Revenue</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">🔍</span>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Discovery Platform</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">IndiaMART operates as a discovery matchmaking platform, not a transactional one. It does not hold inventory, manage logistics, or process end-buyer payments directly.</p>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="p-2 bg-green-100 text-green-700 rounded-lg">💳</span>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Subscription Revenue</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">Sellers pay for verified business inquiries (BuyLeads) through tiered subscription plans (Silver, Gold, Platinum). Top 25% Platinum customers drive the highest retention and revenue.</p>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="p-2 bg-purple-100 text-purple-700 rounded-lg">🌐</span>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Organic Dominance</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">A massive 70-75% of platform traffic is organic, reducing marketing dependency and ensuring highly profitable scalable margins (35-39% EBITDA).</p>
          </div>
        </div>
      </div>

      {/* Subsidiaries Grid */}
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white px-2 mt-8">Subsidiaries & Strategic Investments</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
        {[
          { name: 'Busy Infotech', desc: 'Accounting Software' },
          { name: 'Livekeeping', desc: 'Tally Integration' },
          { name: 'Vyapar', desc: 'Business Management' },
          { name: 'SuperProcure', desc: 'Logistics (Truckhall)' },
          { name: 'Realbooks', desc: 'Cloud Accounting' },
          { name: 'EasyEcom', desc: 'E-commerce Automation' },
          { name: 'Aerchain', desc: 'Procurement Platform' },
          { name: 'IDfy', desc: 'Trust & KYC Solutions' }
        ].map(sub => (
          <div key={sub.name} className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-center hover:scale-105 transition-transform">
            <h3 className="font-bold text-gray-900 dark:text-white">{sub.name}</h3>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 font-medium">{sub.desc}</p>
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <div className="bg-gray-900 text-white p-8 rounded-2xl shadow-xl mx-2 mt-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">💻 Architecture & Tech Stack</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-indigo-400 font-semibold mb-4 border-b border-gray-700 pb-2 uppercase tracking-wider text-sm">Frontend Engineering</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-center gap-2">✔️ <strong>React 18 & TypeScript</strong></li>
              <li className="flex items-center gap-2">✔️ <strong>Tailwind CSS</strong> (Custom theming)</li>
              <li className="flex items-center gap-2">✔️ <strong>react-chartjs-2 & Chart.js</strong> (Performance Visualizers)</li>
              <li className="flex items-center gap-2">✔️ <strong>react-big-calendar</strong> (Event management)</li>
              <li className="flex items-center gap-2">✔️ <strong>Context API</strong> (Global State Mgmt)</li>
            </ul>
          </div>
          <div>
            <h3 className="text-green-400 font-semibold mb-4 border-b border-gray-700 pb-2 uppercase tracking-wider text-sm">Backend & Infrastructure</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-center gap-2">✔️ <strong>Flask (Python)</strong> (RESTful API Services)</li>
              <li className="flex items-center gap-2">✔️ <strong>SQLAlchemy (ORM)</strong> (Database abstractions)</li>
              <li className="flex items-center gap-2">✔️ <strong>SQLite</strong> (Lightweight persistence)</li>
              <li className="flex items-center gap-2">✔️ <strong>Flask-Login</strong> (Session Authentication)</li>
              <li className="flex items-center gap-2">✔️ <strong>Werkzeug Security</strong> (Pass hashing)</li>
            </ul>
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default About;
