import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import { applicationsAPI } from '../services/api';
import { jobsAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Plus, Briefcase, Users, Award, TrendingUp, Settings, MessageSquare, ArrowUpRight, BarChart3, CheckCircle2, XCircle } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import ReactPlayer from 'react-player';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

function RecruiterDashboardPage() {
  const { user } = useAuth();
  const { createConversation } = useChat();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Fallback api calls if standard recruiter analytics isn't explicitly defined
        const result = await fetch('/api/applications/recruiter/analytics', {
           headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }).then(res => res.json());

        if (result.success !== false) {
           setAnalytics(result.stats || result); 
        } else {
           toast.error(result.error || 'Failed to fetch analytics');
        }
      } catch (err) {
        // Handle error state organically without fake data
        setAnalytics(null);
      } finally {
        setLoading(false);
      }
    };

    const fetchApps = async () => {
      try {
        const res = await applicationsAPI.getApplications({ recruiterId: user._id });
        if (res.success) {
           // Sort by newest first
           setApplications(res.applications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        }
      } catch (err) {}
    };

    fetchAnalytics();
    if (user?._id) fetchApps();
  }, [user?._id]);

  const handleUpdateStatus = async (appId, newStatus) => {
      try {
          const res = await applicationsAPI.updateApplicationStatus(appId, newStatus);
          if (res.success) {
              setApplications(applications.map(app => app._id === appId ? { ...app, status: newStatus } : app));
              toast.success(`Application marked as ${newStatus}`);
          } else {
              toast.error(res.error || 'Failed to update status');
          }
      } catch (err) {
          toast.error('Failed to update status');
      }
  };

  const handleMessageCandidate = async (rookieId) => {
      try {
          const res = await createConversation([user._id, rookieId]);
          if (res.success !== false) {
              navigate('/chat');
          } else {
              toast.error(res.error || 'Failed to open chat');
          }
      } catch (err) {
          toast.error('Failed to start conversation');
      }
  };

  const stats = analytics || { totalJobs: 0, totalApplicants: 0, shortlisted: 0, offers: 0, applicationsByJob: [] };
  const applicationsByJob = stats.applicationsByJob || [];

  // Supercharged Chart Designs
  const barChartData = {
    labels: applicationsByJob.map(job => job.title.length > 15 ? job.title.substring(0, 15) + '...' : job.title),
    datasets: [{
      label: 'Applicants',
      data: applicationsByJob.map(job => job.count),
      backgroundColor: 'rgba(99, 102, 241, 0.8)',
      hoverBackgroundColor: 'rgba(79, 70, 229, 1)',
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const lineChartData = {
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
    datasets: [{
      label: 'Engagement Rate',
      data: [0, 0, 0, 0],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const doughnutData = {
    labels: ['Pending', 'Shortlisted', 'Rejected/Other'],
    datasets: [{
      data: [
          Math.max(0, stats.totalApplicants - (stats.shortlisted || 0) - (stats.offers || 0)), 
          stats.shortlisted || 0,
          stats.offers || 0 
      ],
      backgroundColor: ['#3B82F6', '#10B981', '#F43F5E'],
      borderWidth: 0,
      hoverOffset: 15
    }],
  };

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { display: false } } };
  const pieOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } };

  return (
    <div className="font-sans pb-24 relative z-10 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Dark Mode Premium Header */}
      <div className="bg-slate-900 dark:bg-slate-950 border-b border-slate-800 dark:border-slate-800/50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 relative overflow-hidden">
          <div className="absolute top-0 right-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-10 left-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-3xl p-1 shadow-2xl flex items-center justify-center -rotate-3 hover:rotate-0 transition-all duration-300">
                 <div className="w-full h-full bg-slate-900 rounded-[20px] flex items-center justify-center">
                    {user?.companyLogo ? <img src={user.companyLogo} className="w-full h-full rounded-[20px] object-cover"/> : <Building2 size={32} className="text-indigo-400" />}
                 </div>
              </div>
              <div>
                <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tight">
                  {user?.company || 'Command Center'}
                </motion.h1>
                <div className="flex items-center gap-3 text-slate-400 text-sm font-medium">
                   <span>Recruiter Dashboard</span>
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                   <span className="text-emerald-400">System Online</span>
                </div>
              </div>
            </div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full md:w-auto flex gap-3">
               <Link to="/post-job" className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-primary hover:bg-primary-dark text-white rounded-2xl font-bold transition-all shadow-lg shadow-primary/25 active:scale-95">
                 <Plus size={20} /> Post New Job
               </Link>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        
        {/* Key Metrics Dashboard */}
        <motion.div initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { transition: { staggerChildren: 0.1 } } }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
           {[
             { title: 'Active Listings', val: stats.totalJobs, icon: Briefcase, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/30', border: 'border-indigo-100 dark:border-indigo-800/50' },
             { title: 'Total Applicants', val: stats.totalApplicants, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-100 dark:border-blue-800/50' },
             { title: 'Shortlisted', val: stats.shortlisted, icon: Award, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30', border: 'border-emerald-100 dark:border-emerald-800/50' },
             { title: 'Offers Given', val: stats.offers, icon: TrendingUp, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/30', border: 'border-rose-100 dark:border-rose-800/50' }
           ].map((metric, i) => (
              <motion.div key={i} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} className={`bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 dark:shadow-black/20 border ${metric.border} flex flex-col items-center justify-center text-center hover:shadow-2xl hover:-translate-y-2 transition-all duration-300`}>
                 <div className={`w-16 h-16 ${metric.bg} ${metric.color} rounded-2xl flex items-center justify-center mb-4 shadow-inner`}>
                    <metric.icon size={28} />
                 </div>
                 <div className="text-3xl font-black text-slate-800 dark:text-white mb-1">{metric.val}</div>
                 <div className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{metric.title}</div>
              </motion.div>
           ))}
        </motion.div>

        {/* Analytics Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
           
           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="col-span-1 lg:col-span-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
             <div className="flex justify-between items-center mb-8">
               <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Job Performance</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Number of applicants per active listing</p>
               </div>
               <button className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:block dark:text-white">
                 View Report
               </button>
             </div>
             <div className="h-[280px] w-full">
                {applicationsByJob.length > 0 ? (
                    <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { borderDash: [5, 5], grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } } }} />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                       <BarChart3 size={32} className="mb-2 opacity-50" />
                       <span className="text-sm font-medium">No applicant data available yet.</span>
                    </div>
                )}
             </div>
           </motion.div>

           <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="col-span-1 flex flex-col gap-8">
              
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-black/20 border border-white dark:border-slate-700 flex-1 transition-colors duration-300">
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Applicant Pipeline</h3>
                 <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Status distribution across all jobs</p>
                 <div className="h-[180px] w-full relative">
                    <Doughnut data={doughnutData} options={pieOptions} />
                 </div>
              </div>

              <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-900/20 text-white relative overflow-hidden border border-slate-800">
                 <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
                 <h3 className="text-lg font-bold mb-1 flex items-center gap-2 relative z-10">
                    <TrendingUp size={20} className="text-indigo-400" /> Platform Visibility
                 </h3>
                 <p className="text-indigo-200 text-sm mb-4">Engagement on your listings</p>
                 <div className="h-[100px] w-full">
                    <Line data={lineChartData} options={chartOptions} />
                 </div>
              </div>

           </motion.div>
        </div>

        {/* Quick Access Tools */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 px-2">Recruiter Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           {[
             { title: 'Manage Listings', desc: 'Edit active jobs', icon: Briefcase, link: '/jobs', color: 'bg-blue-600' },
             { title: 'Company Culture', desc: 'Update profile perks', icon: Building2, link: `/profile/${user?._id}`, color: 'bg-indigo-600' },
             { title: 'Direct Messages', desc: 'Chat with rookies', icon: MessageSquare, link: '/chat', color: 'bg-emerald-500' },
             { title: 'Settings', desc: 'Account preferences', icon: Settings, link: '#', color: 'bg-slate-700' }
           ].map((tool, i) => (
             <Link key={i} to={tool.link} className="group bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 dark:shadow-black/20 border border-white dark:border-slate-700 hover:shadow-2xl hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300 relative overflow-hidden hover:-translate-y-2">
                <div className={`w-12 h-12 ${tool.color} text-white rounded-[1.25rem] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md`}>
                   <tool.icon size={24} />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors text-lg">{tool.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{tool.desc}</p>
                <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-indigo-500">
                   <ArrowUpRight size={24} />
                </div>
             </Link>
           ))}
        </div>
         {/* Received Applications Review Panel */}
         <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-12 mb-6 px-2 flex items-center gap-2">
            <Users size={24} className="text-indigo-500 dark:text-indigo-400" /> Rookie Applications
         </h2>
         <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-black/20 border border-white dark:border-slate-700 mb-8 overflow-hidden transition-colors duration-300">
            {applications.length === 0 ? (
                <div className="text-center py-10 text-slate-500 dark:text-slate-400">
                   <Users size={48} className="mx-auto mb-4 text-slate-200 dark:text-slate-600" />
                   <p className="text-lg font-medium text-slate-700 dark:text-slate-300">No applications received yet.</p>
                   <p className="text-sm mt-2">When a rookie pitches themselves to your job listings, they will appear here for review.</p>
                </div>
            ) : (
                <div className="space-y-6">
                   {applications.map(app => (
                       <div key={app._id} className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-6 items-start md:items-center relative transition-colors hover:bg-white dark:hover:bg-slate-800 hover:border-indigo-100 dark:hover:border-indigo-900/50 hover:shadow-md">
                          {/* Rookie Info Sidebar */}
                          <div className="flex items-center gap-4 md:w-1/4">
                             <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex-shrink-0 shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                                <img src={app.rookieId?.profilePicture || 'https://via.placeholder.com/150'} alt="Profile" className="w-full h-full object-cover" />
                             </div>
                             <div>
                                <h3 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">{app.rookieId?.name || 'Applicant'}</h3>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider">{app.jobId?.title || 'Unknown Job'}</p>
                             </div>
                          </div>
                          
                          {/* Pitch Area */}
                          <div className="md:w-1/2 w-full">
                             <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                               <Briefcase size={14} className="text-indigo-400" /> The Pitch
                             </h4>
                             <p className="text-slate-600 dark:text-slate-300 text-sm italic leading-relaxed bg-white dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm mb-4">
                               "{app.coverletter}"
                             </p>
                             {app.rookieId?.videoPitch && (
                                <div className="rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-slate-900 aspect-video w-full relative">
                                    <ReactPlayer 
                                      url={app.rookieId.videoPitch} 
                                      width="100%" 
                                      height="100%" 
                                      controls={true} 
                                      className="absolute top-0 left-0"
                                    />
                                </div>
                             )}
                          </div>

                          {/* Action Hub */}
                          <div className="md:w-1/4 flex flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-700 pt-4 md:pt-0 pl-0 md:pl-6 w-full text-center">
                              <span className={`inline-block mx-auto px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                                  app.status === 'shortlisted' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' :
                                  app.status === 'rejected' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800' :
                                  'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                              }`}>
                                  {app.status}
                              </span>

                              {app.status === 'applied' ? (
                                <div className="flex gap-2 justify-center w-full">
                                    <button onClick={() => handleUpdateStatus(app._id, 'shortlisted')} className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl flex items-center justify-center gap-1 transition-all shadow-md shadow-emerald-500/20 active:scale-95">
                                        <CheckCircle2 size={16} /> Accept
                                    </button>
                                    <button onClick={() => handleUpdateStatus(app._id, 'rejected')} className="flex-1 px-4 py-2.5 bg-rose-50 dark:bg-rose-900/20 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 font-bold rounded-xl flex items-center justify-center gap-1 transition-colors border border-rose-200 dark:border-rose-800/50">
                                        <XCircle size={16} /> Reject
                                    </button>
                                </div>
                              ) : app.status === 'shortlisted' ? (
                                <div className="flex justify-center w-full">
                                    <button onClick={() => handleMessageCandidate(app.rookieId?._id)} className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-500/20 active:scale-95">
                                        <MessageSquare size={16} /> Message Details
                                    </button>
                                </div>
                              ) : null}
                              
                              <Link to={`/profile/${app.rookieId?._id}`} className="text-sm font-bold text-indigo-600 hover:text-indigo-500 mt-3 inline-flex items-center justify-center gap-1 group w-full">
                                 View Full Profile <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                              </Link>
                          </div>
                       </div>
                   ))}
                </div>
            )}
         </div>

      </div>
    </div>
  );
}

export default RecruiterDashboardPage;
