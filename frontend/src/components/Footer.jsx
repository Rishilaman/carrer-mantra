import { useState } from 'react';
import { Send, MessageSquare, Mail, Github, Linkedin, Twitter } from 'lucide-react';
import { submitSuggestion } from '../services/suggestionService';

function Footer() {
  const [suggestion, setSuggestion] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!suggestion.trim()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      await submitSuggestion(suggestion, email);
      
      setSubmitStatus('success');
      setSuggestion('');
      setEmail('');
      
      setTimeout(() => setSubmitStatus(null), 3000);
    } catch (error) {
      console.error('Error submitting suggestion:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 backdrop-blur-lg border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Suggestions Form */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="w-6 h-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">Share Your Suggestions</h3>
            </div>
            <p className="text-white/70 text-sm mb-4">
              Help us improve! Share your feedback, feature requests, or report issues.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Your Suggestion
                </label>
                <textarea
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  placeholder="Tell us what you think..."
                  className="w-full h-24 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !suggestion.trim()}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Suggestion
                  </>
                )}
              </button>

              {submitStatus === 'success' && (
                <div className="p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm text-center">
                  Thank you! Your suggestion has been submitted.
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
                  Failed to submit. Please try again later.
                </div>
              )}
            </form>
          </div>

          {/* About & Links */}
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-3">Career Mantra AI</h3>
              <p className="text-white/70 text-sm leading-relaxed">
                Your intelligent career companion powered by AI. Get personalized career guidance, 
                resume analysis, and roadmap planning to achieve your professional goals.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-white mb-3">Connect With Us</h4>
              <div className="flex gap-4">
                <a
                  href="mailto:support@careermantra.ai"
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/20 hover:border-purple-400"
                  title="Email"
                >
                  <Mail className="w-5 h-5 text-white" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/20 hover:border-purple-400"
                  title="GitHub"
                >
                  <Github className="w-5 h-5 text-white" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/20 hover:border-purple-400"
                  title="LinkedIn"
                >
                  <Linkedin className="w-5 h-5 text-white" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/20 hover:border-purple-400"
                  title="Twitter"
                >
                  <Twitter className="w-5 h-5 text-white" />
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-white/60">
                <p>© 2024 Career Mantra AI. All rights reserved.</p>
                <div className="flex gap-4">
                  <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                  <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
