import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setDepartment(user.department || '');
      if (user.profile_image) setPreviewUrl(`/static/images/${user.profile_image}`);
    }
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setToast(null);

    try {
      // Update profile info
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ full_name: fullName, department }),
      });

      if (!res.ok) throw new Error('Failed to update profile info');

      // Update image if selected
      if (profileImage) {
        const formData = new FormData();
        formData.append('profile_image', profileImage);
        
        const imgRes = await fetch('/api/profile/upload', {
          method: 'POST',
          body: formData,
        });
        
        if (!imgRes.ok) throw new Error('Failed to upload image');
      }

      setToast({ message: 'Profile updated successfully! Refreshing to apply changes...', type: 'success' });
      
      setTimeout(() => {
         window.location.reload(); 
      }, 1500);

    } catch (err: any) {
      setToast({ message: err.message || 'An error occurred', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Your Profile</h1>
      
      {toast && (
        <div className={`mb-4 p-4 rounded-lg shadow ${toast.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {toast.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 space-y-6">
        
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 border-b border-gray-100 dark:border-gray-700 pb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-indigo-500 bg-gray-200">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Profile Picture</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500 dark:text-gray-400
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-indigo-50 file:text-indigo-700
                hover:file:bg-indigo-100 dark:file:bg-indigo-900 dark:file:text-indigo-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username (Read Only)</label>
            <input type="text" value={user?.username || ''} disabled className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-4 py-2 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 sm:text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role (Read Only)</label>
            <input type="text" value={user?.role || ''} disabled className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-4 py-2 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 uppercase sm:text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
            <input 
              type="text" 
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 dark:bg-gray-800 dark:border-gray-600 dark:text-white sm:text-sm" 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
            <input 
              type="text" 
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 dark:bg-gray-800 dark:border-gray-600 dark:text-white sm:text-sm" 
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end border-t border-gray-100 dark:border-gray-700">
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 bg-indigo-600 text-white rounded-lg shadow flex items-center ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-indigo-700'} transition-colors`}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
