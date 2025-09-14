import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { useAuth } from '../hooks/useAuth';
import { adminAPI } from '../services/api';
import { Navigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AdminStats from '../components/admin/AdminStats';
import UserManagement from '../components/admin/UserManagement';
import MovieManagement from '../components/admin/MovieManagement';
import ReviewManagement from '../components/admin/ReviewManagement';
import { 
  FiBarChart2,  // Changed from FiBarChart3 to FiBarChart2
  FiUsers, 
  FiFilm, 
  FiMessageSquare,
  FiSettings
} from 'react-icons/fi';

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Redirect if not admin
  if (!isAuthenticated || !user?.isAdmin) {
    return <Navigate to="/" replace />;
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: FiBarChart2 }, // Changed here too
    { id: 'users', label: 'Users', icon: FiUsers },
    { id: 'movies', label: 'Movies', icon: FiFilm },
    { id: 'reviews', label: 'Reviews', icon: FiMessageSquare },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">Manage your movie review platform</p>
        </div>

        {/* Tab Navigation */}
        <div className="card mb-8">
          <div className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'dashboard' && <AdminStats />}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'movies' && <MovieManagement />}
          {activeTab === 'reviews' && <ReviewManagement />}
          {activeTab === 'settings' && <AdminSettings />}
        </div>
      </div>
    </div>
  );
};

const AdminSettings = () => (
  <div className="card p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Settings</h3>
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-gray-900 mb-2">Platform Settings</h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Allow user registration</span>
            <input type="checkbox" defaultChecked className="rounded" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Require email verification</span>
            <input type="checkbox" className="rounded" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Enable movie recommendations</span>
            <input type="checkbox" defaultChecked className="rounded" />
          </div>
        </div>
      </div>
      <div className="pt-4 border-t">
        <button className="btn btn-primary">Save Settings</button>
      </div>
    </div>
  </div>
);

export default AdminDashboard;
