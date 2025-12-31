import { useState, useEffect } from 'react';
import { Briefcase, MapPin, Building, Search, Clock, CheckCircle, Loader2, X, Upload } from 'lucide-react';
import axios from 'axios';

function JobBoard({ user }) {
    const [jobs, setJobs] = useState([]);
    const [userApplications, setUserApplications] = useState([]); // Store applied job IDs
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState(null);

    // Application Modal State
    const [selectedJob, setSelectedJob] = useState(null);
    const [isApplying, setIsApplying] = useState(false);
    const [appForm, setAppForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phoneNumber || '',
        skills: '',
        qualification: '',
        coverLetter: ''
    });
    const [resumeFile, setResumeFile] = useState(null);
    const [customAnswers, setCustomAnswers] = useState({});

    useEffect(() => {
        fetchJobs();
        fetchUserApplications();
    }, []);

    // Update form when user prop changes or modal opens
    useEffect(() => {
        if (selectedJob && user) {
            setAppForm(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
                phone: user.phoneNumber || ''
            }));
        }
    }, [selectedJob, user]);

    const fetchJobs = async () => {
        try {
            const response = await axios.get('/api/jobs', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setJobs(response.data);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUserApplications = async () => {
        try {
            const response = await axios.get('/api/student/applications', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            // Store just the job IDs for easy checking
            setUserApplications(response.data.map(app => app.job._id || app.job));
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("File size must be less than 2MB");
                return;
            }
            setResumeFile(file);
        }
    };

    const submitApplication = async (e) => {
        e.preventDefault();
        setIsApplying(true);

        try {
            const formData = new FormData();
            formData.append('name', appForm.name);
            formData.append('email', appForm.email);
            formData.append('phone', appForm.phone);
            formData.append('skills', appForm.skills);
            formData.append('qualification', appForm.qualification);
            formData.append('coverLetter', appForm.coverLetter);
            formData.append('customAnswers', JSON.stringify(
                Object.entries(customAnswers).map(([q, a]) => ({ question: q, answer: a }))
            ));

            if (resumeFile) {
                formData.append('resume', resumeFile);
            }

            await axios.post(`/api/jobs/${selectedJob._id}/apply`, formData, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setMessage({ type: 'success', text: 'Application submitted successfully!' });

            // Update local state immediately
            setUserApplications(prev => [...prev, selectedJob._id]);

            setSelectedJob(null);
            setResumeFile(null);
            setCustomAnswers({});
            // Auto dismiss
            setTimeout(() => setMessage(null), 3000);

        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to apply.' });
        } finally {
            setIsApplying(false);
        }
    };

    const filteredJobs = jobs.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 lg:p-6 space-y-6 relative">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 lg:p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Find Your Dream Job</h1>
                    <p className="text-blue-100 max-w-xl">
                        Explore thousands of job opportunities. Your next career move starts here.
                    </p>

                    <div className="mt-8 relative max-w-2xl">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by job title, company, or location..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-xl bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-blue-500/30 shadow-lg transition-all"
                        />
                    </div>
                </div>
            </div>

            {message && (
                <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
                    }`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : null}
                    {message.text}
                </div>
            )}

            {/* Job List */}
            <div className="grid gap-4">
                {isLoading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : filteredJobs.length > 0 ? (
                    filteredJobs.map(job => (
                        <div key={job._id} className="bg-white rounded-xl p-6 border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group">
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xl group-hover:scale-110 transition-transform">
                                            {job.company.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{job.title}</h3>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-gray-500 text-sm mt-1">
                                                <span className="flex items-center gap-1">
                                                    <Building className="w-4 h-4" /> {job.company}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="w-4 h-4" /> {job.location}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" /> {new Date(job.createdAt).toLocaleDateString()}
                                                </span>
                                                <span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-medium uppercase tracking-wide">
                                                    {job.type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 text-gray-600 line-clamp-2 text-sm leading-relaxed">
                                        {job.description}
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {job.requirements && job.requirements.slice(0, 3).map((req, i) => (
                                            <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-medium">
                                                {req}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-3 min-w-[140px]">
                                    {job.salary && (
                                        <span className="text-gray-900 font-semibold">{job.salary}</span>
                                    )}
                                    <button
                                        onClick={() => setSelectedJob(job)}
                                        disabled={userApplications.includes(job._id)}
                                        className={`w-full px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${userApplications.includes(job._id)
                                                ? 'bg-green-100 text-green-700 cursor-not-allowed hover:bg-green-100'
                                                : 'bg-gray-900 text-white hover:bg-blue-600'
                                            }`}
                                    >
                                        {userApplications.includes(job._id) ? (
                                            <>
                                                <CheckCircle className="w-4 h-4" />
                                                Applied
                                            </>
                                        ) : (
                                            'Apply Now'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                        <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-gray-900 font-medium text-lg">No jobs found</h3>
                        <p className="text-gray-500">Try adjusting your search terms</p>
                    </div>
                )}
            </div>

            {/* APPLICATION MODAL */}
            {selectedJob && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Apply for {selectedJob.title}</h2>
                                <p className="text-sm text-gray-500">{selectedJob.company}</p>
                            </div>
                            <button onClick={() => setSelectedJob(null)} className="p-2 hover:bg-gray-100 rounded-full">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={submitApplication} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input type="text" required value={appForm.name} onChange={e => setAppForm({ ...appForm, name: e.target.value })}
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input type="email" required value={appForm.email} onChange={e => setAppForm({ ...appForm, email: e.target.value })}
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                    <input type="tel" required value={appForm.phone} onChange={e => setAppForm({ ...appForm, phone: e.target.value })}
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                                    <input type="text" required value={appForm.qualification} onChange={e => setAppForm({ ...appForm, qualification: e.target.value })}
                                        placeholder="e.g. B.Tech Computer Science"
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
                                <input type="text" required value={appForm.skills} onChange={e => setAppForm({ ...appForm, skills: e.target.value })}
                                    placeholder="e.g. React, Node.js, Python"
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Resume (PDF/Word, max 2MB)</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative">
                                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                    <div className="flex flex-col items-center">
                                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                        <p className="text-sm text-gray-600 font-medium">{resumeFile ? resumeFile.name : "Click to upload resume"}</p>
                                        <p className="text-xs text-gray-400 mt-1">Supported: PDF, DOC, DOCX</p>
                                    </div>
                                </div>
                            </div>

                            {selectedJob.customQuestions && selectedJob.customQuestions.length > 0 && (
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                    <h3 className="font-semibold text-blue-900 mb-3 text-sm">Additional Questions</h3>
                                    <div className="space-y-3">
                                        {selectedJob.customQuestions.map((q, i) => (
                                            <div key={i}>
                                                <label className="block text-sm font-medium text-blue-800 mb-1">{q.question}</label>
                                                <input
                                                    type="text"
                                                    required={q.required}
                                                    value={customAnswers[q.question] || ''}
                                                    onChange={e => setCustomAnswers({ ...customAnswers, [q.question]: e.target.value })}
                                                    className="w-full p-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Cover Letter (Optional)</label>
                                <textarea rows="3" value={appForm.coverLetter} onChange={e => setAppForm({ ...appForm, coverLetter: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>

                            <div className="flex gap-3 pt-4 border-t border-gray-100">
                                <button type="button" onClick={() => setSelectedJob(null)}
                                    className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isApplying}
                                    className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex justify-center">
                                    {isApplying ? <Loader2 className="animate-spin" /> : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default JobBoard;
