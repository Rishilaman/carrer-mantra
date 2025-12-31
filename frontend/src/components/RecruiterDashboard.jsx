import { useState, useEffect } from 'react';
import { Plus, Users, Layout, MapPin, DollarSign, Briefcase, ChevronRight, X, Check, Eye } from 'lucide-react';
import axios from 'axios';

function RecruiterDashboard() {
    const [activeTab, setActiveTab] = useState('jobs'); // 'jobs', 'create', 'applications'
    const [myJobs, setMyJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applications, setApplications] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        title: '', company: '', location: '', type: 'Full-time', description: '', requirements: '', salary: ''
    });
    const [customQuestions, setCustomQuestions] = useState([]);
    const [newQuestion, setNewQuestion] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (activeTab === 'jobs') fetchMyJobs();
    }, [activeTab]);

    useEffect(() => {
        if (selectedJob) fetchApplications(selectedJob._id);
    }, [selectedJob]);

    const fetchMyJobs = async () => {
        try {
            const response = await axios.get('/api/recruiter/jobs', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setMyJobs(response.data);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        }
    };

    const fetchApplications = async (jobId) => {
        try {
            const response = await axios.get(`/api/recruiter/jobs/${jobId}/applications`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setApplications(response.data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const addQuestion = () => {
        if (newQuestion.trim()) {
            setCustomQuestions([...customQuestions, { question: newQuestion, type: 'text', required: true }]);
            setNewQuestion("");
        }
    };

    const removeQuestion = (index) => {
        setCustomQuestions(customQuestions.filter((_, i) => i !== index));
    };

    const createJob = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await axios.post('/api/jobs', { ...formData, customQuestions }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setActiveTab('jobs');
            setFormData({ title: '', company: '', location: '', type: 'Full-time', description: '', requirements: '', salary: '' });
            setCustomQuestions([]);
            fetchMyJobs();
        } catch (error) {
            alert('Failed to post job');
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateStatus = async (appId, status) => {
        try {
            await axios.put(`/api/recruiter/applications/${appId}`, { status }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            // Refresh list
            if (selectedJob) fetchApplications(selectedJob._id);
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    return (
        <div className="p-4 lg:p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>
                    <p className="text-gray-500 text-sm">Manage jobs and candidates</p>
                </div>
                <div className="flex bg-white rounded-lg p-1 shadow-sm border border-gray-200">
                    <button
                        onClick={() => { setActiveTab('jobs'); setSelectedJob(null); }}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'jobs' && !selectedJob ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        My Jobs
                    </button>
                    <button
                        onClick={() => { setActiveTab('create'); setSelectedJob(null); }}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'create' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        Post a Job
                    </button>
                </div>
            </div>

            {/* CREATE JOB VIEW */}
            {activeTab === 'create' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Post a New Job</h2>
                    <form onSubmit={createJob} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                <input type="text" required className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g. Senior Frontend Dev" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                <input type="text" required className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })}
                                    placeholder="e.g. Acme Corp" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                <input type="text" required className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    placeholder="e.g. Remote, NY" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                    <option>Full-time</option>
                                    <option>Part-time</option>
                                    <option>Contract</option>
                                    <option>Internship</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Salary Range</label>
                            <input type="text" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.salary} onChange={e => setFormData({ ...formData, salary: e.target.value })}
                                placeholder="e.g. $100k - $120k" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Requirements (comma separated)</label>
                            <input type="text" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.requirements} onChange={e => setFormData({ ...formData, requirements: e.target.value })}
                                placeholder="React, Node.js, 3+ years exp" />
                        </div>
                        <div>
                            <textarea required rows="4" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Job details..." />
                        </div>

                        {/* Custom Questions Section */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Custom Questions for Applicants</label>
                            <div className="flex gap-2 mb-2">
                                <input
                                    type="text"
                                    value={newQuestion}
                                    onChange={(e) => setNewQuestion(e.target.value)}
                                    placeholder="e.g. Do you have a portfolio?"
                                    className="flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
                                />
                                <button type="button" onClick={addQuestion} className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800">
                                    <Plus className="w-4 h-4" /> Add
                                </button>
                            </div>

                            <div className="space-y-2 mt-2">
                                {customQuestions.map((q, i) => (
                                    <div key={i} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200 text-sm">
                                        <span>{q.question}</span>
                                        <button type="button" onClick={() => removeQuestion(i)} className="text-red-500 hover:text-red-700">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50">
                            {isSubmitting ? 'Posting...' : 'Post Job'}
                        </button>
                    </form>
                </div>
            )}

            {/* MY JOBS LIST */}
            {activeTab === 'jobs' && !selectedJob && (
                <div className="grid gap-4">
                    {myJobs.map(job => (
                        <div key={job._id} className="bg-white rounded-xl p-6 border border-gray-100 flex items-center justify-between hover:shadow-md transition-all">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
                                <p className="text-gray-500 text-sm">{job.location} • {job.type} • Posted {new Date(job.createdAt).toLocaleDateString()}</p>
                                <div className="flex gap-2 mt-2">
                                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                        {job.status}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => { setSelectedJob(job); setActiveTab('job_apps'); }}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                                View Applications <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                    {myJobs.length === 0 && <p className="text-center text-gray-500 py-12">No jobs posted yet. Post your first job!</p>}
                </div>
            )}

            {/* VIEW APPLICATIONS */}
            {selectedJob && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Applications for {selectedJob.title}</h2>
                            <button onClick={() => setSelectedJob(null)} className="text-sm text-blue-600 hover:underline mt-1">← Back to jobs</button>
                        </div>
                        <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-600">
                            {applications.length} Applicants
                        </span>
                    </div>

                    <div className="divide-y divide-gray-200">
                        {applications.map(app => (
                            <div key={app._id} className="p-6 flex items-start justify-between hover:bg-gray-50 transition-colors">
                                <div>
                                    <h3 className="font-semibold text-gray-900">{app.name || app.applicant?.name || 'Unknown Candidate'}</h3>
                                    <p className="text-sm text-gray-500">{app.email} • {app.phone}</p>
                                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                                        <p><span className="font-medium">Qualification:</span> {app.qualification}</p>
                                        <p><span className="font-medium">Skills:</span> {app.skills?.join(', ')}</p>
                                        {app.resumeUrl && (
                                            <a href={`http://localhost:3001${app.resumeUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 mt-1">
                                                <Briefcase className="w-3 h-3" /> View Resume
                                            </a>
                                        )}

                                        {/* Custom Answers View */}
                                        {app.customAnswers && app.customAnswers.length > 0 && (
                                            <div className="mt-2 text-xs bg-gray-50 p-2 rounded border border-gray-200">
                                                <p className="font-medium mb-1">Question Responses:</p>
                                                {app.customAnswers.map((ans, idx) => (
                                                    <div key={idx} className="mb-1">
                                                        <span className="text-gray-500">{ans.question}:</span> <span className="text-gray-900">{ans.answer}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="text-xs text-gray-400 mt-2">Applied on {new Date(app.createdAt).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 text-xs rounded-full font-medium uppercase tracking-wide
                    ${app.status === 'shortlisted' ? 'bg-green-100 text-green-700' :
                                            app.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {app.status}
                                    </span>

                                    {app.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => updateStatus(app._id, 'shortlisted')} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100" title="Shortlist">
                                                <Check className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => updateStatus(app._id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="Reject">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {applications.length === 0 && <p className="text-center text-gray-500 py-12">No applications yet.</p>}
                    </div>
                </div>
            )}
        </div>
    );
}

export default RecruiterDashboard;
