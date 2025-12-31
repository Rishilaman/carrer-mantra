import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, TrendingUp, Loader2, X } from 'lucide-react';
import axios from 'axios';

function ResumeAnalyzer() {
  const [resumeText, setResumeText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/webp'
    ];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a PDF, DOC, DOCX, TXT, or Image (JPG, PNG) file');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploadedFile(file);
    setIsAnalyzing(true);

    try {
      // Upload file to backend for text extraction
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/upload-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setResumeText(response.data.text);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert(error.response?.data?.error || 'Failed to extract text from file. Please try pasting the text directly.');
      removeFile();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setResumeText('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const analyzeResume = async () => {
    if (!resumeText.trim()) return;

    setIsAnalyzing(true);
    try {
      const response = await axios.post('/api/analyze-resume', {
        resumeText
      });
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error:', error);
      setAnalysis({
        error: 'Failed to analyze resume. Please make sure the backend is running.'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-4 lg:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-xl shadow-lg border border-white/20 p-4 lg:p-6 mb-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl lg:text-2xl font-bold text-white mb-2">AI Resume Analyzer</h2>
              <p className="text-white/80">
                Paste your resume text below and get instant AI-powered feedback on content,
                formatting, keywords, and improvement suggestions.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* File Upload Section */}
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Upload Resume File
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="resume-upload"
                />
                <label
                  htmlFor="resume-upload"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white/10 border-2 border-dashed border-white/30 rounded-lg hover:border-purple-400 hover:bg-white/20 transition-all cursor-pointer"
                >
                  <Upload className="w-5 h-5 text-white" />
                  <span className="text-white text-sm">
                    {uploadedFile ? uploadedFile.name : 'Choose file (PDF, DOC, IMG)'}
                  </span>
                </label>
                {uploadedFile && (
                  <button
                    onClick={removeFile}
                    className="px-4 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-lg transition-all flex items-center gap-2 text-red-200"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-sm">Remove</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-white/50 mt-2">
                Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG (Max 5MB)
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/20"></div>
              <span className="text-white/50 text-sm">OR</span>
              <div className="flex-1 h-px bg-white/20"></div>
            </div>

            {/* Text Area Section */}
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">
                Paste Resume Text
              </label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="w-full h-48 lg:h-64 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
            </div>

            <button
              onClick={analyzeResume}
              disabled={isAnalyzing || (!resumeText.trim() && !uploadedFile)}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5" />
                  Analyze Resume
                </>
              )}
            </button>
            {uploadedFile && (
              <p className="text-center text-sm text-white/70">
                Ready to analyze: <span className="font-medium text-white">{uploadedFile.name}</span>
              </p>
            )}
          </div>
        </div>

        {analysis && !analysis.error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Detailed Analysis</h3>
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{analysis.analysis}</p>
                </div>
              </div>

              {analysis.suggestions && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Improvement Suggestions
                  </h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">{analysis.suggestions}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {analysis.score && (
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl shadow-sm border border-blue-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Overall Score</h3>
                  <div className="flex items-center justify-center">
                    <div className="relative w-32 h-32">
                      <svg className="transform -rotate-90 w-32 h-32">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="#e5e7eb"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="#3b82f6"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${analysis.score * 3.51} 351`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-bold text-gray-900">{analysis.score}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-600 mt-4">
                    {analysis.score >= 80 ? 'Excellent!' : analysis.score >= 60 ? 'Good progress' : 'Needs improvement'}
                  </p>
                </div>
              )}

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Tips</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Use action verbs and quantify achievements
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Tailor resume to job description
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Keep it concise (1-2 pages)
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Include relevant keywords
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {analysis?.error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Analysis Failed</h3>
                <p className="text-red-700">{analysis.error}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResumeAnalyzer;
