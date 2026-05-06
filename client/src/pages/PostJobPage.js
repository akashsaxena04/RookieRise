import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobs } from '../contexts/JobsContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { Briefcase, Building2, MapPin, DollarSign, ListChecks, AlignLeft, Send } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

function PostJobPage() {
  const { createJob, loading } = useJobs();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    company: user?.company || '',
    location: '',
    type: 'Full-time',
    salary: '',
    description: '',
    requirements: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDescriptionChange = (value) => {
    setFormData({ ...formData, description: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.company || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Convert requirements from comma-separated string to array
    const jobData = {
      ...formData,
      requirements: formData.requirements.split(',').map(r => r.trim()).filter(r => r)
    };

    const result = await createJob(jobData);
    if (result.success !== false) {
      toast.success('Job posted successfully!');
      navigate('/recruiter-dashboard');
    } else {
      toast.error(result.error || 'Failed to post job');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans pb-24 top-shadow text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Header */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white pt-12 pb-24 px-4 relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl mix-blend-screen pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl mix-blend-screen pointer-events-none"></div>
        
        <div className="max-w-3xl mx-auto relative z-10 text-center">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-xl">
               <Briefcase size={28} className="text-white" />
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
               Post a New Opportunity
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-slate-400 text-lg">
               Reach thousands of ambitious entry-level professionals instantly.
            </motion.p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-12 relative z-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
           <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {/* Job Title */}
                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                       <Briefcase size={16} className="text-primary dark:text-secondary" /> Job Title *
                    </label>
                    <input type="text" name="title" value={formData.title} onChange={handleChange} required className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-slate-900 dark:text-white" placeholder="e.g. Junior Frontend Developer" />
                 </div>

                 {/* Company */}
                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                       <Building2 size={16} className="text-primary dark:text-secondary" /> Company Name *
                    </label>
                    <input type="text" name="company" value={formData.company} onChange={handleChange} required className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-slate-900 dark:text-white" placeholder="Your Company Ltd." />
                 </div>

                 {/* Location */}
                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                       <MapPin size={16} className="text-primary dark:text-secondary" /> Location
                    </label>
                    <input type="text" name="location" value={formData.location} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-slate-900 dark:text-white" placeholder="e.g. Remote, New York, NY" />
                 </div>

                 {/* Salary */}
                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                       <DollarSign size={16} className="text-primary dark:text-secondary" /> Salary Range
                    </label>
                    <input type="text" name="salary" value={formData.salary} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-slate-900 dark:text-white" placeholder="e.g. $60k - $80k" />
                 </div>
              </div>

              {/* Job Type */}
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Job Type</label>
                <select name="type" value={formData.type} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-slate-900 dark:text-white">
                   <option value="Full-time">Full-time</option>
                   <option value="Part-time">Part-time</option>
                   <option value="Contract">Contract</option>
                   <option value="Internship">Internship</option>
                </select>
              </div>

              {/* Requirements */}
              <div>
                 <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                    <ListChecks size={16} className="text-primary dark:text-secondary" /> Matchmaking Requirements (Comma Separated)
                 </label>
                 <input type="text" name="requirements" value={formData.requirements} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-slate-900 dark:text-white" placeholder="e.g. React, Node.js, Graphic Design" />
                 <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">These act as keywords for our Smart Matchmaking algorithm against Rookie skills.</p>
              </div>

              {/* Description */}
              <div>
                 <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                    <AlignLeft size={16} className="text-primary dark:text-secondary" /> Job Description *
                 </label>
                 <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-slate-900 dark:text-white">
                   <ReactQuill 
                     theme="snow" 
                     value={formData.description} 
                     onChange={handleDescriptionChange} 
                     className="min-h-[200px]"
                   />
                 </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 transition-colors">
                 <button type="button" onClick={() => navigate('/recruiter-dashboard')} className="px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">Cancel</button>
                 <button type="submit" disabled={loading} className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/25 active:scale-95 flex items-center gap-2">
                   {loading ? 'Posting...' : <><Send size={18} /> Publish Listing</>}
                 </button>
              </div>
           </form>
        </motion.div>
      </div>
    </div>
  );
}

export default PostJobPage;
