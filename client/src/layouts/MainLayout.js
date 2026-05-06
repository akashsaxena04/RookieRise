import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useTheme } from '../contexts/ThemeContext';
import NotificationDropdown from '../components/NotificationDropdown';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Briefcase, LayoutDashboard, MessageSquare, User, LogOut, Rocket, Moon, Sun } from 'lucide-react';
import ChatbotWidget from '../components/ChatbotWidget';
import './MainLayout.css'; // Preserved for any legacy root styles but strictly using Tailwind

function MainLayout({ children }) {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (socket) {
      socket.on('new_notification', (data) => {
        toast.info(data.message, { icon: '🔔' });
        // Optionally fetch notifications to update badge
      });

      socket.on('receive_message', (data) => {
        if (!location.pathname.startsWith('/chat')) {
          toast.info(`New message received`, { icon: '💬' });
        }
      });

      return () => {
        socket.off('new_notification');
        socket.off('receive_message');
      };
    }
  }, [socket, location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  const NavLink = ({ to, icon: Icon, children }) => {
    const isActive = location.pathname.startsWith(to) && to !== '/' || (to === '/' && location.pathname === '/');
    return (
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Link 
          to={to} 
          onClick={closeMenu}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 font-medium ${
            isActive 
              ? 'bg-blue-50 text-primary dark:bg-primary/20 dark:text-secondary shadow-sm' 
              : 'text-slate-600 hover:text-primary hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-secondary'
          }`}
        >
          <Icon size={18} className={isActive ? 'text-primary dark:text-secondary' : 'text-slate-400 dark:text-slate-500'} />
          {children}
        </Link>
      </motion.div>
    );
  };

  const MotionLink = motion(Link);

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-900 flex flex-col font-sans text-slate-900 dark:text-slate-100 relative transition-colors duration-300">
      {/* Global ambient background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/40 via-[#f8fafc]/60 to-[#f8fafc] dark:from-primary-dark/20 dark:via-slate-900 dark:to-slate-900 pointer-events-none -z-50 transition-colors duration-300"></div>

      {/* Sticky Premium Navbar */}
      <nav className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled ? 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border-b border-slate-200/50 dark:border-slate-800/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-black/20' : 'bg-white/30 dark:bg-slate-900/30 backdrop-blur-md border-b border-white/20 dark:border-slate-800/20'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="bg-gradient-to-tr from-primary to-secondary p-2 rounded-xl group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
                <Rocket size={24} className="text-white" />
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 tracking-tight">
                RookieRise
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-2">
              <NavLink to="/jobs" icon={Briefcase}>Browse Jobs</NavLink>
              
              {user?.type === 'rookie' && (
                <NavLink to="/dashboard" icon={LayoutDashboard}>My Dashboard</NavLink>
              )}
              {user?.type === 'recruiter' && (
                <NavLink to="/recruiter-dashboard" icon={LayoutDashboard}>Recruiter Dashboard</NavLink>
              )}
              
              <NavLink to="/chat" icon={MessageSquare}>Messages</NavLink>
              
              {user ? (
                <div className="flex items-center gap-2 pl-4 ml-4 border-l border-slate-200 dark:border-slate-700">
                  <button onClick={toggleTheme} className="p-2 text-slate-500 hover:text-secondary dark:text-slate-400 transition-colors">
                    {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                  <NotificationDropdown />
                  <NavLink to={`/profile/${user._id}`} icon={User}>Profile</NavLink>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-red-600 font-medium hover:bg-red-50 rounded-xl transition-colors duration-300"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </motion.button>
                </div>
              ) : (
                <div className="flex items-center gap-3 pl-4 ml-4 border-l border-slate-200 dark:border-slate-700">
                   <button onClick={toggleTheme} className="p-2 text-slate-500 hover:text-secondary dark:text-slate-400 transition-colors">
                     {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                   </button>
                   <Link to="/login" className="px-5 py-2.5 text-slate-700 dark:text-slate-300 font-bold hover:text-primary dark:hover:text-secondary transition-colors">
                      Sign In
                   </Link>
                   <MotionLink whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} to="/register" className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all shadow-md shadow-primary/20">
                      Sign Up
                   </MotionLink>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-4">
              <button onClick={toggleTheme} className="p-2 text-slate-500 dark:text-slate-400 hover:text-secondary transition-colors">
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              {user && <NotificationDropdown />}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-slate-200 bg-white"
            >
              <div className="px-4 pt-2 pb-6 space-y-1 shadow-lg">
                <NavLink to="/jobs" icon={Briefcase}>Browse Jobs</NavLink>
                {user?.type === 'rookie' && (
                  <NavLink to="/dashboard" icon={LayoutDashboard}>My Dashboard</NavLink>
                )}
                {user?.type === 'recruiter' && (
                  <NavLink to="/recruiter-dashboard" icon={LayoutDashboard}>Recruiter Dashboard</NavLink>
                )}
                <NavLink to="/chat" icon={MessageSquare}>Messages</NavLink>
                
                {user ? (
                  <>
                    <div className="h-px bg-slate-100 my-2"></div>
                    <NavLink to={`/profile/${user._id}`} icon={User}>Profile</NavLink>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-3 text-red-600 font-medium hover:bg-red-50 rounded-xl transition-colors duration-300"
                    >
                      <LogOut size={18} />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="h-px bg-slate-100 my-2"></div>
                    <Link to="/login" onClick={closeMenu} className="flex items-center gap-2 px-4 py-3 text-slate-700 font-bold hover:bg-slate-50 rounded-xl transition-colors w-full">
                       Sign In
                    </Link>
                    <Link to="/register" onClick={closeMenu} className="flex items-center gap-2 px-4 py-3 text-blue-600 font-bold hover:bg-blue-50 rounded-xl transition-colors w-full">
                       Sign Up
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content Area */}
      <main className={location.pathname === '/' ? "flex-grow w-full" : "flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Premium Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200/60 dark:border-slate-800 mt-auto transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Rocket size={20} className="text-primary dark:text-secondary" />
              <span className="text-lg font-bold text-slate-800 dark:text-white">RookieRise</span>
            </div>
            <p className="text-slate-500 text-sm">
              &copy; {new Date().getFullYear()} RookieRise. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm font-medium text-slate-500">
              <a href="#" className="hover:text-blue-600 transition-colors">About</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Terms</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
      
      <ChatbotWidget />
    </div>
  );
}

export default MainLayout;
