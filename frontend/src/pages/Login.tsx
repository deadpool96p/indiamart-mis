import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (data.success) {
        login(data.user);
        navigate('/');
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Login request failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] transition-transform hover:scale-[1.01]">
        <div className="mb-8 fade-in">
          <img className="mx-auto h-20 w-auto rounded-full shadow-sm bg-white p-1" src="/static/images/logo.png" alt="IndiaMART" />
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">Sign in to your account</h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && <div className="p-3 bg-red-100 text-red-700 text-sm rounded-lg border border-red-200">{error}</div>}
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <input type="text" required value={username} onChange={e => setUsername(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white placeholder-gray-500 rounded-t-lg focus:outline-none focus:ring-indiamart-blue focus:border-indiamart-blue focus:z-10 sm:text-sm"
                placeholder="Username" />
            </div>
            <div>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white placeholder-gray-500 rounded-b-lg focus:outline-none focus:ring-indiamart-blue focus:border-indiamart-blue focus:z-10 sm:text-sm"
                placeholder="Password" />
            </div>
          </div>
          <div>
            <button type="submit" className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-[#2E3192] hover:bg-[#1C1E6F] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indiamart-blue transition duration-200">
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
