import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useJobs } from '../contexts/JobsContext';
import { useAuth } from '../contexts/AuthContext';
import { useApplications } from '../contexts/ApplicationsContext';
import JobSkeletonCard from '../components/JobSkeletonCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Briefcase, Clock, Flame, Filter, ChevronLeft, ChevronRight, CheckCircle2, ArrowRight, Bookmark } from 'lucide-react';

function JobListingPage() {
  const { jobs, fetchJobs, loading, error, totalPages, currentPage } = useJobs();
  const { user, toggleSaveJob } = useAuth();
  const { applications, fetchApplications } = useApplications();
  
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    type: '',
    experience: ''
  });
  
  const [page, setPage] = useState(1);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  useEffect(() => {
    fetchJobs({ ...filters, page, userId: user?._id });
    if (user?.type === 'rookie') {
       fetchApplications({ rookieId: user._id });
    }
  }, [page, user, fetchApplications]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs({ ...filters, page: 1, userId: user?._id });
  };

  const handleReset = () => {
    const defaultFilters = { search: '', location: '', type: '', experience: '' };
    setFilters(defaultFilters);
    setPage(1);
    fetchJobs({ ...defaultFilters, userId: user?._id });
  };

  const handlePageChange = (newPage) => {
      if (newPage >= 1 && newPage <= totalPages) {
          setPage(newPage);
          window.scrollTo({ top: 0, behavior: 'smooth' });
      }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  const MotionLink = motion(Link);

  return (
    <div className="font-sans text-slate-900 dark:text-slate-100 pb-20 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border-b border-white/50 dark:border-slate-800/50 py-12 px-4 shadow-sm relative overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100/30 to-indigo-100/30 dark:from-primary-dark/20 dark:to-slate-900/50 -z-10"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tight transition-colors duration-300">Explore Opportunities</h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 font-medium max-w-2xl transition-colors duration-300">Discover roles specifically looking for your rookie talent.</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8 flex flex-col lg:flex-row gap-8">
        
        {/* Mobile Filter Toggle */}
        <button 
          className="lg:hidden flex items-center justify-center gap-2 w-full py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
        >
          <Filter size={18} /> {isFiltersOpen ? 'Hide Filters' : 'Show Filters'}
        </button>

        {/* Sidebar Filters */}
        <AnimatePresence>
          {(isFiltersOpen || window.innerWidth >= 1024) && (
            <motion.aside 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:w-1/4 flex flex-col gap-6"
            >
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2rem] p-6 border border-white dark:border-slate-700 shadow-2xl shadow-slate-200/50 dark:shadow-black/20 sticky top-28 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-6">
                  <Filter size={20} className="text-primary dark:text-secondary" />
                  <h3 className="font-black text-xl text-slate-900 dark:text-white tracking-tight">Filters</h3>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Keywords</label>
                    <div className="relative">
                      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input 
                        type="text" name="search" value={filters.search} onChange={handleFilterChange}
                        placeholder="Job title, skills..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Location</label>
                    <div className="relative">
                      <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input 
                        type="text" name="location" value={filters.location} onChange={handleFilterChange}
                        placeholder="City or Remote"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Job Type</label>
                    <div className="relative">
                      <Briefcase size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
                      <select name="type" value={filters.type} onChange={handleFilterChange} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none transition-all dark:text-white">
                        <option value="">All Types</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Experience</label>
                    <div className="relative">
                      <Clock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
                      <select name="experience" value={filters.experience} onChange={handleFilterChange} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none transition-all dark:text-white">
                        <option value="">Any Experience</option>
                        <option value="Entry Level">Entry Level</option>
                        <option value="Mid Level">Mid Level</option>
                        <option value="Senior Level">Senior Level</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col gap-3">
                    <button onClick={handleSearch} className="w-full py-2.5 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all shadow-md shadow-primary/20 active:scale-[0.98]">
                      Apply Filters
                    </button>
                    <button onClick={handleReset} className="w-full py-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium rounded-xl transition-all">
                      Clear All
                    </button>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Job Listings Area */}
        <div className="lg:w-3/4 flex flex-col gap-6">
          {loading ? (
            <motion.div 
              initial="hidden" animate="show" 
              variants={{ show: { transition: { staggerChildren: 0.1 } } }}
              className="space-y-4"
            >
              {[1, 2, 3].map(i => <JobSkeletonCard key={i} />)}
            </motion.div>
          ) : error ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-3xl p-8 text-center text-red-600 dark:text-red-400">
              <p className="mb-4">{error}</p>
              <button onClick={handleReset} className="px-6 py-2 bg-white dark:bg-slate-800 rounded-full font-medium shadow-sm hover:bg-red-50 dark:hover:bg-slate-700 transition-colors">Try Again</button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-16 text-center shadow-sm transition-colors duration-300">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-slate-400 dark:text-slate-500" size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No jobs found</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">We couldn't find any positions matching your current filters.</p>
              <button onClick={handleReset} className="px-6 py-2 border border-slate-200 dark:border-slate-600 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center px-2">
                <p className="text-slate-500 dark:text-slate-400 font-medium">Showing <span className="text-slate-900 dark:text-white">{jobs.length}</span> results</p>
                <div className="text-sm text-slate-400 dark:text-slate-500">Page {currentPage} of {totalPages || 1}</div>
              </div>

              <motion.div 
                initial="hidden" animate="show" 
                variants={{ show: { transition: { staggerChildren: 0.1 } } }}
                className="space-y-4"
              >
                {jobs.map(job => (
                  <motion.div key={job._id} variants={cardVariants} className="group bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[2rem] border border-white dark:border-slate-700 p-8 shadow-xl shadow-slate-200/40 dark:shadow-black/20 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    
                    {/* Visual flair element */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-secondary/10 dark:from-secondary/5 to-transparent rounded-bl-full -z-10 group-hover:scale-125 transition-transform duration-700"></div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-[1.25rem] flex flex-shrink-0 items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-700 shadow-md">
                           {job.recruiterId?.companyLogo ? (
                             <img src={job.recruiterId.companyLogo} alt="Logo" className="w-full h-full object-cover" />
                           ) : (
                             <Briefcase size={28} className="text-primary dark:text-secondary" />
                           )}
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors tracking-tight">{job.title}</h3>
                          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">{job.company}</p>
                        </div>
                      </div>

                      {/* SMART MATCHMAKING INDICATOR */}
                      {user?.type === 'rookie' && job.matchPercentage !== undefined && (
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-sm shadow-sm border ${
                          job.matchPercentage >= 75 ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800' :
                          job.matchPercentage >= 50 ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800' :
                          'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}>
                          {job.matchPercentage >= 75 && <Flame size={16} fill="currentColor" />}
                          {job.matchPercentage}% Match
                        </div>
                      )}
                      
                      {/* BOOKMARK BUTTON */}
                      {user?.type === 'rookie' && (
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleSaveJob(job._id);
                          }}
                          className={`p-2 rounded-xl border transition-colors ${user.savedJobs?.includes(job._id) ? 'bg-primary/10 border-primary/30 text-primary dark:text-secondary dark:border-secondary/30' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 hover:text-primary dark:hover:text-secondary hover:border-primary/30'}`}
                        >
                          <Bookmark size={20} fill={user.savedJobs?.includes(job._id) ? "currentColor" : "none"} />
                        </button>
                      )}
                    </div>

                    <div className="text-slate-600 dark:text-slate-300 line-clamp-2 text-sm leading-relaxed mb-6" dangerouslySetInnerHTML={{ __html: job.description || 'No description provided.' }}>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mb-6 text-sm">
                      <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg flex items-center gap-1"><MapPin size={14}/> {job.location}</span>
                      <span className="px-3 py-1 bg-primary/10 dark:bg-primary/20 text-primary dark:text-secondary rounded-lg font-medium">{job.type}</span>
                      <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg">{job.experience}</span>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-700 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-sm text-slate-400 flex items-center gap-1">
                        <Clock size={14} /> Posted {job.postedDate ? new Date(job.postedDate).toLocaleDateString() : 'recently'}
                      </div>
                      <div className="flex w-full sm:w-auto gap-2">
                        {user?.type === 'recruiter' ? (
                          user?._id === job.recruiterId._id ? (
                            <button className="flex-1 sm:flex-none px-6 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-medium rounded-xl transition-colors">
                              Manage
                            </button>
                          ) : (
                            <MotionLink whileTap={{ scale: 0.95 }} to={`/jobs/${job._id}`} className="flex-1 sm:flex-none px-6 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-medium rounded-xl transition-colors text-center">
                              View Details
                            </MotionLink>
                          )
                        ) : (() => {
                          const userApp = applications.find(a => (a.jobId?._id === job._id || a.jobId === job._id));
                          const hasApplied = userApp && userApp.status !== 'rejected';
                          return hasApplied ? (
                            <Link to={`/jobs/${job._id}`} className="flex-1 sm:flex-none px-6 py-2.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold rounded-xl text-center border border-emerald-100 dark:border-emerald-800 flex items-center justify-center gap-1">
                               <CheckCircle2 size={16} /> Applied
                            </Link>
                          ) : (
                            <MotionLink whileTap={{ scale: 0.95 }} to={`/jobs/${job._id}`} className="group/btn flex-1 sm:flex-none px-6 py-2.5 bg-primary dark:bg-primary text-white hover:bg-primary-dark font-medium rounded-xl transition-colors shadow-md shadow-primary/10 flex items-center justify-center gap-2">
                              View Details & Apply <ArrowRight size={16} className="opacity-0 -ml-4 group-hover/btn:opacity-100 group-hover/btn:ml-0 transition-all duration-300" />
                            </MotionLink>
                          );
                        })()}
                      </div>
                    </div>

                  </motion.div>
                ))}
              </motion.div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)} 
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none transition-all"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="flex items-center gap-1 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
                    Page <span className="text-slate-900 dark:text-white bg-white dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700">{currentPage}</span> of {totalPages}
                  </div>
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)} 
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none transition-all"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobListingPage;
