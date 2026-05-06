import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { ArrowUpRight, Code, Briefcase, Zap, Star, Video, MessageSquare, Target } from 'lucide-react';
import './HomePage.css';
import landingHero from '../assets/landing_hero.png';

function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans selection:bg-primary selection:text-white relative overflow-hidden transition-colors duration-300">
      
      {/* Background ambient noise/gradient with subtle saffron warmth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-[#f8fafc] to-[#f8fafc] dark:from-primary-dark/30 dark:via-slate-900 dark:to-slate-900 -z-20 pointer-events-none transition-colors duration-300"></div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
        
        <div className="lg:w-[55%] relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-[4.5rem] sm:text-[6rem] leading-[0.92] font-black tracking-tighter mb-8 text-slate-900 dark:text-white drop-shadow-sm transition-colors duration-300">
              Entry level <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary italic font-serif font-light pr-4">finally</span> <br />
              makes sense.
            </h1>
            
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-lg font-medium leading-relaxed transition-colors duration-300">
              We threw out the "5 years experience required" nonsense. Real, vetted opportunities specifically curated for ambitious fresh graduates and early-career talent.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              {!isAuthenticated ? (
                <>
                  <Link 
                    to="/register" 
                    className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-2 px-10 py-5 bg-primary text-white rounded-full font-bold text-lg hover:bg-primary-dark hover:-translate-y-1 transition-all overflow-hidden shadow-2xl shadow-primary/20"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      Get Started Free <ArrowUpRight size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </Link>
                  <Link 
                    to="/jobs" 
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-full font-bold text-lg hover:bg-slate-50 dark:hover:bg-slate-700 hover:-translate-y-1 transition-all border border-slate-200 dark:border-slate-700 shadow-sm"
                  >
                    Explore Jobs
                  </Link>
                </>
              ) : (
                <Link 
                  to="/jobs" 
                  className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-2 px-10 py-5 bg-secondary text-white rounded-full font-bold text-lg hover:opacity-90 transition-all shadow-2xl shadow-secondary/30"
                >
                  Go to Dashboard <ArrowUpRight size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              )}
            </div>
            
            {/* Quick stats / details */}
            <div className="mt-12 flex items-center gap-8 text-slate-500 dark:text-slate-400 font-medium">
              <div className="flex flex-col">
                <span className="text-2xl font-black text-slate-900 dark:text-white">2,400+</span>
                <span className="text-sm">Rookies Hired</span>
              </div>
              <div className="w-px h-10 bg-slate-200 dark:bg-slate-700"></div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-slate-900 dark:text-white">500+</span>
                <span className="text-sm">Active Companies</span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="lg:w-[45%] relative w-full mt-10 lg:mt-0">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* The creative image container */}
            <div className="relative rounded-[2.5rem] overflow-hidden aspect-[4/5] bg-slate-200 shadow-2xl shadow-slate-900/10 z-10 border-[6px] border-white backdrop-blur-xl">
              <img 
                src={landingHero} 
                alt="Professional working" 
                className="w-full h-full object-cover scale-[1.03] hover:scale-100 transition-transform duration-1000 ease-out"
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/10 to-transparent pointer-events-none"></div>
              
              {/* Floating UI Card inside Image */}
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-5 rounded-2xl border border-white/40 dark:border-slate-700/40 shadow-2xl transform hover:-translate-y-2 transition-transform duration-500 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1 flex items-center gap-1">
                      <Target size={12} /> 98% Match
                    </p>
                    <p className="text-slate-900 dark:text-white font-bold text-xl leading-tight">Product Designer</p>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">TechCorp Inc.</p>
                  </div>
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-white shadow-lg">
                    <ArrowUpRight size={24} />
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative background blobs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-gradient-to-tr from-secondary/20 to-primary/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof Marquee */}
      <section className="py-10 border-y border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm overflow-hidden flex items-center transition-colors duration-300">
        <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-widest text-sm whitespace-nowrap pl-8 pr-12 hidden md:block">Trusted by forward-thinking teams</p>
        <div className="flex gap-16 animate-[pulse_10s_ease-in-out_infinite] opacity-60 grayscale items-center justify-around w-full px-4 font-black text-2xl tracking-tighter text-slate-800 dark:text-slate-200">
           <span>ACME Corp</span>
           <span>Globex</span>
           <span>Soylent</span>
           <span>Initech</span>
           <span>Stark Ind.</span>
        </div>
      </section>

      {/* How It Works (Detailed Section) */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-6">How RookieRise Works</h2>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium">A streamlined, transparent process designed to get you hired without the runaround.</p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-blue-200 via-indigo-200 to-blue-200 -z-10 -translate-y-1/2 border-t-2 border-dashed border-slate-300/50"></div>

          {[
            { icon: Video, title: "1. Build Your Profile", desc: "Upload your resume and a 60-second video pitch. Let companies see the real you." },
            { icon: Target, title: "2. Smart Match", desc: "Our algorithm highlights jobs where your exact skill set is needed, ignoring arbitrary experience requirements." },
            { icon: MessageSquare, title: "3. Direct Chat", desc: "Skip the inbox void. When there's a match, chat instantly with the hiring manager." }
          ].map((step, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 shadow-xl shadow-slate-200/20 dark:shadow-black/20 rounded-[2rem] p-10 relative group hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center mb-8 transform -rotate-3 group-hover:rotate-0 transition-transform">
                <step.icon size={30} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{step.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 text-lg font-medium leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-16 text-center">Unfair Advantages</h2>
        
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Large Card */}
          <div className="md:col-span-2 bg-primary text-white rounded-[2.5rem] p-10 md:p-14 flex flex-col justify-between overflow-hidden relative group shadow-2xl shadow-primary/20 border border-primary-dark">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white text-sm font-semibold mb-8">
                <Zap size={16} className="text-accent" /> Fast Track
              </div>
              <h3 className="text-4xl sm:text-5xl font-black mb-6 tracking-tight leading-tight max-w-lg">Direct Recruiter Access. No Middlemen.</h3>
              <p className="text-blue-100 text-xl max-w-md font-medium leading-relaxed">Skip the ATS black hole. Chat directly with decision-makers who actually want to hire entry-level talent.</p>
            </div>
            {/* Ambient Background Glow inside the card */}
            <div className="absolute -right-20 -bottom-20 w-[500px] h-[500px] bg-gradient-to-tl from-secondary/40 via-accent/10 to-transparent blur-3xl rounded-full group-hover:scale-110 transition-transform duration-1000 pointer-events-none"></div>
          </div>

          {/* Small Card 1 */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[2.5rem] p-10 shadow-lg shadow-slate-200/50 dark:shadow-black/30 hover:shadow-xl transition-all duration-300 flex flex-col justify-center group relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-16 h-16 bg-amber-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-6 transition-transform shadow-sm">
                <Star size={28} className="text-amber-500" />
              </div>
              <h3 className="text-2xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">Showcase Potential</h3>
              <p className="text-slate-600 dark:text-slate-300 font-medium text-lg leading-relaxed">Let your personality win the interview with short video pitches.</p>
            </div>
          </div>

          {/* Small Card 2 */}
          <div className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-[2.5rem] p-10 shadow-2xl shadow-primary/30 relative overflow-hidden flex flex-col justify-center group border border-primary">
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md group-hover:-rotate-6 transition-transform shadow-inner">
                <Code size={28} className="text-white" />
              </div>
              <h3 className="text-2xl font-black mb-4 tracking-tight">Smart Matching</h3>
              <p className="text-indigo-200 font-medium text-lg leading-relaxed">Our algorithm connects your raw skills directly to team needs.</p>
            </div>
            {/* Pattern overlay */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_white_1px,_transparent_1px)] bg-[length:20px_20px]"></div>
          </div>

          {/* Medium Card */}
          <div className="md:col-span-2 bg-gradient-to-r from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 rounded-[2.5rem] p-10 md:p-14 flex items-center justify-between overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-black/30">
            <div className="max-w-lg z-10">
              <h3 className="text-3xl sm:text-4xl font-black mb-4 text-slate-900 dark:text-white tracking-tight leading-tight">Built for your generation.</h3>
              <p className="text-slate-600 dark:text-slate-300 text-xl mb-8 font-medium leading-relaxed">A hiring platform that feels like an app you actually want to use. No clunky interfaces, no endless forms.</p>
              <Link to="/register" className="font-bold text-white bg-secondary px-8 py-4 rounded-full hover:opacity-90 hover:-translate-y-1 transition-all inline-flex items-center gap-2 text-lg shadow-lg shadow-secondary/20">
                Join the platform <ArrowUpRight size={20} />
              </Link>
            </div>
            <div className="hidden sm:block relative translate-x-4">
              <div className="w-40 h-40 bg-white rounded-[2rem] shadow-2xl shadow-slate-300 flex items-center justify-center relative z-10 rotate-12 group-hover:rotate-0 transition-transform duration-700">
                <Briefcase size={56} className="text-primary" />
              </div>
              {/* Animated rings */}
              <div className="absolute inset-0 bg-secondary/10 rounded-[2rem] rotate-12 scale-110 opacity-50 -z-10"></div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Detailed Footer */}
      <footer className="bg-primary text-indigo-200 py-16 mt-10 border-t-[12px] border-secondary relative overflow-hidden">
        {/* Subtle rangoli-style background pattern for the footer */}
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,_white_2px,_transparent_2px)] bg-[length:40px_40px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
          <div className="md:col-span-2">
            <h4 className="text-white text-3xl font-black tracking-tight mb-4">RookieRise.</h4>
            <p className="max-w-sm font-medium mb-6 text-slate-300">The premier hiring platform for ambitious fresh graduates and modern companies.</p>
            <div className="flex gap-4">
              {/* Social placeholders */}
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer transition-colors shadow-inner"></div>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer transition-colors shadow-inner"></div>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer transition-colors shadow-inner"></div>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-lg tracking-wide uppercase">For Rookies</h4>
            <ul className="space-y-4 font-medium">
              <li><Link to="/jobs" className="hover:text-blue-400 transition-colors">Browse Jobs</Link></li>
              <li><Link to="/register" className="hover:text-blue-400 transition-colors">Create Profile</Link></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Resume Tips</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-lg tracking-wide uppercase">For Companies</h4>
            <ul className="space-y-4 font-medium">
              <li><Link to="/register" className="hover:text-blue-400 transition-colors">Post a Job</Link></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Search Talent</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Pricing</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-white/10 text-sm font-medium flex flex-col md:flex-row justify-between items-center">
          <p>© {new Date().getFullYear()} RookieRise Inc. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
