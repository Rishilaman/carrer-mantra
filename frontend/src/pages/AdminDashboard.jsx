import { useState, useEffect } from 'react';
import {
  Users, MessageSquare, Shield, LogOut, Eye, CheckCircle, Clock, AlertCircle,
  Edit, Trash2, Plus, BarChart3, UserPlus, Save, X
} from 'lucide-react';
import axios from 'axios';

function AdminDashboard({ admin, onLogout }) {
  const [activeTab, setActiveTab] = useState('stats');
  const [users, setUsers] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '' });

  // Custom Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'user' | 'suggestion', id: string }
  const [deleteError, setDeleteError] = useState('');

  // Derived counts
  const studentCount = users.filter(u => u.role === 'student' || !u.role).length;
  const recruiterCount = users.filter(u => u.role === 'recruiter').length;

  // Filter users based on active tab
  const getDisplayedUsers = () => {
    if (activeTab === 'students') return users.filter(u => u.role === 'student' || !u.role);
    if (activeTab === 'recruiters') return users.filter(u => u.role === 'recruiter');
    return [];
  };

  const displayedUsers = getDisplayedUsers();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const [usersRes, suggestionsRes, statsRes] = await Promise.all([
        axios.get('/api/admin/users', config),
        axios.get('/api/admin/suggestions', config),
        axios.get('/api/admin/stats', config)
      ]);

      setUsers(usersRes.data);
      setSuggestions(suggestionsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSuggestionStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(`/api/admin/suggestions/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuggestions(suggestions.map(s =>
        s._id === id ? { ...s, status } : s
      ));
    } catch (error) {
      console.error('Error updating suggestion:', error);
    }
  };

  const initiateDeleteUser = (id) => {
    setItemToDelete({ type: 'user', id });
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      const token = localStorage.getItem('adminToken');

      if (itemToDelete.type === 'user') {
        await axios.delete(`/api/admin/users/${itemToDelete.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUsers(users.filter(u => u._id !== itemToDelete.id));
      } else if (itemToDelete.type === 'suggestion') {
        await axios.delete(`/api/admin/suggestions/${itemToDelete.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuggestions(suggestions.filter(s => s._id !== itemToDelete.id));
      }

      setShowDeleteModal(false);
      setItemToDelete(null);
    } catch (error) {
      console.error('Error deleting item:', error);
      setDeleteError(error.response?.data?.error || 'Failed to delete item. Please try again.');
    }
  };

  const updateUser = async (id, userData) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.put(`/api/admin/users/${id}`, userData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUsers(users.map(u => u._id === id ? response.data : u));
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const createUser = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post('/api/admin/users', newUser, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUsers([...users, response.data]);
      setNewUser({ name: '', email: '', password: '' });
      setShowCreateUser(false);
    } catch (error) {
      console.error('Error creating user:', error);
      alert(error.response?.data?.error || 'Failed to create user');
    }
  };

  const initiateDeleteSuggestion = (id) => {
    setItemToDelete({ type: 'suggestion', id });
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'reviewed': return <Eye className="w-4 h-4 text-blue-500" />;
      case 'implemented': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-orange-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-orange-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-red-400" />
            <div>
              <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-white/70 text-sm">Welcome, {admin.username}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white/5 backdrop-blur-sm border-r border-white/10 min-h-screen p-4">
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'stats'
                ? 'bg-red-600 text-white'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
            >
              <BarChart3 className="w-5 h-5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'students'
                ? 'bg-red-600 text-white'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
            >
              <Users className="w-5 h-5" />
              Applicants ({studentCount})
            </button>
            <button
              onClick={() => setActiveTab('recruiters')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'recruiters'
                ? 'bg-red-600 text-white'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
            >
              <Users className="w-5 h-5" />
              Recruiters ({recruiterCount})
            </button>
            <button
              onClick={() => setActiveTab('suggestions')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'suggestions'
                ? 'bg-red-600 text-white'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
            >
              <MessageSquare className="w-5 h-5" />
              Suggestions ({suggestions.length})
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Stats Dashboard */}
          {activeTab === 'stats' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Admin Dashboard</h2>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/70 text-sm">Total Users</p>
                      <p className="text-2xl font-bold text-white">{stats.totalUsers || 0}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-400" />
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/70 text-sm">Total Suggestions</p>
                      <p className="text-2xl font-bold text-white">{stats.totalSuggestions || 0}</p>
                    </div>
                    <MessageSquare className="w-8 h-8 text-green-400" />
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/70 text-sm">Pending</p>
                      <p className="text-2xl font-bold text-white">{stats.pendingSuggestions || 0}</p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-400" />
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/70 text-sm">Implemented</p>
                      <p className="text-2xl font-bold text-white">{stats.implementedSuggestions || 0}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                  <h3 className="text-lg font-bold text-white mb-4">Recent Users</h3>
                  <div className="space-y-3">
                    {stats.recentUsers?.slice(0, 5).map((user) => (
                      <div key={user._id} className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{user.name}</p>
                          <p className="text-white/60 text-sm">{user.email}</p>
                        </div>
                        <span className="text-white/60 text-xs">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                  <h3 className="text-lg font-bold text-white mb-4">Recent Suggestions</h3>
                  <div className="space-y-3">
                    {stats.recentSuggestions?.slice(0, 5).map((suggestion) => (
                      <div key={suggestion._id} className="border-b border-white/10 pb-2">
                        <p className="text-white text-sm">{suggestion.suggestion.substring(0, 60)}...</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-white/60 text-xs">{suggestion.email}</span>
                          <span className={`text-xs px-2 py-1 rounded ${suggestion.status === 'pending' ? 'bg-yellow-500/20 text-yellow-200' :
                            suggestion.status === 'reviewed' ? 'bg-blue-500/20 text-blue-200' :
                              'bg-green-500/20 text-green-200'
                            }`}>
                            {suggestion.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users Management (Shared View for Students & Recruiters) */}
          {(activeTab === 'students' || activeTab === 'recruiters') && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    {activeTab === 'students' ? 'Applicant Management' : 'Recruiter Management'}
                  </h2>
                  <p className="text-white/60">
                    Managing {activeTab === 'students' ? 'student accounts' : 'recruiter accounts'}
                  </p>
                </div>
                <button
                  onClick={() => setShowCreateUser(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Add User
                </button>
              </div>

              {/* Create User Modal */}
              {showCreateUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                  <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6 w-full max-w-md">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-white">Create New User</h3>
                      <button
                        onClick={() => setShowCreateUser(false)}
                        className="text-white/70 hover:text-white"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Name"
                        value={newUser.name}
                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                        className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50"
                      />
                      <input
                        type="email"
                        placeholder="Email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50"
                      />
                      <input
                        type="password"
                        placeholder="Password"
                        value={newUser.password}
                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50"
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={createUser}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                        >
                          <Save className="w-4 h-4" />
                          Create
                        </button>
                        <button
                          onClick={() => setShowCreateUser(false)}
                          className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-white/5">
                      <tr>
                        <th className="px-6 py-4 text-left text-white font-medium">Name</th>
                        <th className="px-6 py-4 text-left text-white font-medium">Role</th>
                        <th className="px-6 py-4 text-left text-white font-medium">Email</th>
                        <th className="px-6 py-4 text-left text-white font-medium">Joined</th>
                        <th className="px-6 py-4 text-left text-white font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {displayedUsers.length === 0 && (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-white/50">
                            No {activeTab === 'students' ? 'applicants' : 'recruiters'} found.
                          </td>
                        </tr>
                      )}
                      {displayedUsers.map((user) => (
                        <tr key={user._id} className="hover:bg-white/5">
                          <td className="px-6 py-4">
                            {editingUser === user._id ? (
                              <input
                                type="text"
                                defaultValue={user.name}
                                onBlur={(e) => updateUser(user._id, { name: e.target.value, email: user.email })}
                                className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white"
                              />
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-white">{user.name}</span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-xs ${user.role === 'recruiter'
                              ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30'
                              : user.role === 'admin'
                                ? 'bg-red-500/20 text-red-200 border border-red-500/30'
                                : 'bg-blue-500/20 text-blue-200 border border-blue-500/30'
                              }`}>
                              {user.role || 'student'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {editingUser === user._id ? (
                              <input
                                type="email"
                                defaultValue={user.email}
                                onBlur={(e) => updateUser(user._id, { name: user.name, email: e.target.value })}
                                className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white"
                              />
                            ) : (
                              <span className="text-white/70">{user.email}</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-white/70">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => setEditingUser(editingUser === user._id ? null : user._id)}
                                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => initiateDeleteUser(user._id)}
                                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Suggestions Management */}
          {activeTab === 'suggestions' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Suggestions Management</h2>
              <div className="space-y-4">
                {suggestions.map((suggestion) => (
                  <div key={suggestion._id} className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(suggestion.status)}
                        <span className="text-white font-medium capitalize">{suggestion.status}</span>
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={suggestion.status}
                          onChange={(e) => updateSuggestionStatus(suggestion._id, e.target.value)}
                          className="px-3 py-1 bg-white/10 border border-white/20 rounded text-white text-sm"
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="implemented">Implemented</option>
                        </select>
                        <button
                          onClick={() => initiateDeleteSuggestion(suggestion._id)}
                          className="p-2 bg-red-600 hover:bg-red-700 text-white rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-white mb-3">{suggestion.suggestion}</p>
                    <div className="flex items-center justify-between text-sm text-white/60">
                      <span>From: {suggestion.email}</span>
                      <span>{new Date(suggestion.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6 w-full max-w-sm">
              <div className="flex items-center gap-3 mb-4 text-white">
                <AlertCircle className="w-8 h-8 text-red-500" />
                <h3 className="text-lg font-bold">Confirm Deletion</h3>
              </div>

              <p className="text-white/80 mb-6">
                Are you sure you want to delete this {itemToDelete?.type}? This action cannot be undone.
              </p>

              {deleteError && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded text-red-200 text-sm">
                  {deleteError}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;