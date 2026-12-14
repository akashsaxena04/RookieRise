import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useTheme } from '../contexts/ThemeContext';
import NotificationDropdown from '../components/NotificationDropdown';
import ChatbotWidget from '../components/ChatbotWidget';
import Avatar from '../components/ui/Avatar';
import IconButton from '../components/ui/IconButton';
import { toast } from 'react-toastify';

function BrandMark({ size = 'md' }) {
  const dim = size === 'sm' ? 'w-7 h-7 rounded-md' : 'w-8 h-8 rounded-lg';
  return (
    <div className={`${dim} bg-primary text-white flex items-center justify-center font-bold shadow-xs shrink-0`}>
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
        />
      </svg>
    </div>
  );
}

function ThemeIcon({ isDarkMode }) {
  return isDarkMode ? (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="4" />
      <path
        strokeLinecap="round"
        d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
      />
    </svg>
  ) : (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.5 15.5A8.5 8.5 0 018.5 3.5 8.5 8.5 0 1020.5 15.5z"
      />
    </svg>
  );
}

function MainLayout({ children }) {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  const isLanding = location.pathname === '/';

  useEffect(() => {
    if (socket) {
      const handleNotif = (data) => {
        toast.info(data.message);
      };
      const handleMsg = () => {
        if (!location.pathname.startsWith('/chat')) {
          toast.info('New message received');
        }
      };

      socket.on('new_notification', handleNotif);
      socket.on('receive_message', handleMsg);

      return () => {
        socket.off('new_notification', handleNotif);
        socket.off('receive_message', handleMsg);
      };
    }
  }, [socket, location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
        setIsMobileSidebarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    setIsMobileSidebarOpen(false);
    navigate('/');
  };

  /* -------------------------------------------------------
     LANDING LAYOUT (Floating Liquid-Glass Navbar)
     ------------------------------------------------------- */
  if (isLanding) {
    const landingLinks = [
      { name: 'Explore', to: '/jobs', isAnchor: false },
      { name: 'Experiences', to: '/experiences', isAnchor: false },
      { name: 'How It Works', to: '#how-it-works', isAnchor: true },
      { name: 'Match Engine', to: '#matching', isAnchor: true },
    ];

    const dashboardHref = user?.type === 'recruiter' ? '/recruiter-dashboard' : '/dashboard';

    return (
      <div className="relative min-h-screen bg-background text-text antialiased font-ui overflow-x-hidden selection:bg-rose selection:text-white">
        <header className="fixed top-3 sm:top-5 inset-x-0 z-50 px-4 sm:px-6 max-w-6xl mx-auto select-none">
          <div
            className={`w-full h-16 sm:h-[66px] px-5 sm:px-7 rounded-[18px] transition-all duration-300 flex items-center justify-between ${
              isScrolled ? 'liquid-glass-scrolled shadow-lg' : 'liquid-glass shadow-md'
            }`}
          >
            <Link to="/" className="flex items-center gap-2.5 group">
              <BrandMark />
              <span className="font-ui font-extrabold text-base tracking-tight text-text">
                Rookie<span className="text-primary">Rise</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7">
              {landingLinks.map((link) =>
                link.isAnchor ? (
                  <a
                    key={link.name}
                    href={link.to}
                    className="font-ui text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-primary transition-colors duration-150 py-1"
                  >
                    {link.name}
                  </a>
                ) : (
                  <Link
                    key={link.name}
                    to={link.to}
                    className="font-ui text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-primary transition-colors duration-150 py-1"
                  >
                    {link.name}
                  </Link>
                )
              )}
            </nav>

            <div className="flex items-center gap-2.5">
              <IconButton
                size="md"
                variant="ghost"
                ariaLabel={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                onClick={toggleTheme}
              >
                <ThemeIcon isDarkMode={isDarkMode} />
              </IconButton>

              {user ? (
                <Link
                  to={dashboardHref}
                  className="inline-flex items-center justify-center font-ui text-xs sm:text-sm font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all shadow-xs"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hidden sm:inline-flex font-ui text-xs font-bold px-3 py-2 text-text-secondary hover:text-primary transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center font-ui text-xs sm:text-sm font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all shadow-xs"
                  >
                    Get Started
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text hover:bg-surface-alt/70 transition-colors"
                aria-label="Toggle navigation menu"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-2 p-4 rounded-2xl liquid-glass-scrolled shadow-xl border border-border space-y-1.5">
              {landingLinks.map((link) =>
                link.isAnchor ? (
                  <a
                    key={link.name}
                    href={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block font-ui text-sm font-semibold text-text py-2 px-3 rounded-lg hover:bg-surface-alt/70 transition-colors"
                  >
                    {link.name}
                  </a>
                ) : (
                  <Link
                    key={link.name}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block font-ui text-sm font-semibold text-text py-2 px-3 rounded-lg hover:bg-surface-alt/70 transition-colors"
                  >
                    {link.name}
                  </Link>
                )
              )}
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block font-ui text-sm font-semibold text-primary py-2 px-3 rounded-lg hover:bg-surface-alt/70 transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>
          )}
        </header>

        <main className="relative z-10">{children}</main>
        <ChatbotWidget />
      </div>
    );
  }

  /* -------------------------------------------------------
     WORKSPACE LAYOUT (InternCheck Sticky Navbar + Left Sidebar)
     ------------------------------------------------------- */
  const isRecruiter = user?.type === 'recruiter';
  const displayName = user?.name || 'Guest';
  const roleLabel = isRecruiter ? 'Recruiter' : user ? 'Rookie' : 'Visitor';

  const navItems = [
    {
      name: 'Browse Jobs',
      href: '/jobs',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v1.069m7.5 0c1.353.078 2.68.235 3.974.465M8.25 6.319a44.6 44.6 0 00-3.974.465"
          />
        </svg>
      ),
    },
    {
      name: 'Experiences',
      href: '/experiences',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
          />
        </svg>
      ),
    },
    ...(user && !isRecruiter
      ? [
          {
            name: 'My Dashboard',
            href: '/dashboard',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                />
              </svg>
            ),
          },
        ]
      : []),
    ...(isRecruiter
      ? [
          {
            name: 'Dashboard',
            href: '/recruiter-dashboard',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"
                />
              </svg>
            ),
          },
          {
            name: 'Post a Job',
            href: '/post-job',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            ),
          },
        ]
      : []),
    ...(user
      ? [
          {
            name: 'Messages',
            href: '/chat',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.636 1.07.498 1.684l-.532 2.392a.75.75 0 001.03.834l2.772-1.232c.504-.224 1.082-.206 1.58.052A9.458 9.458 0 0012 20.25z"
                />
              </svg>
            ),
          },
          {
            name: 'Profile',
            href: `/profile/${user._id}`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
            ),
          },
        ]
      : [
          {
            name: 'Sign In',
            href: '/login',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
            ),
          },
          {
            name: 'Create Account',
            href: '/register',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
                />
              </svg>
            ),
          },
        ]),
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="px-3 py-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted px-3 mb-2 font-ui">
            Navigation
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.href ||
                location.pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileSidebarOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-xs font-semibold font-ui transition-all duration-150 select-none text-left ${
                    isActive
                      ? 'bg-rose-soft text-primary font-bold shadow-2xs border border-primary/20'
                      : 'text-text-secondary hover:text-text hover:bg-surface-alt border border-transparent'
                  }`}
                >
                  <span className={`shrink-0 ${isActive ? 'text-primary' : 'text-text-muted'}`}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.name}</span>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-primary ml-auto shrink-0" />}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Profile Card */}
      <div className="p-3 border-t border-border mt-auto">
        {user ? (
          <div className="rounded-[var(--radius-md)] bg-surface-alt border border-border p-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                name={displayName}
                src={user.profilePicture}
                size="sm"
                variant="brand"
                className="rounded-full"
              />
              <div className="min-w-0 flex-1">
                <p className="font-ui font-bold text-xs text-text truncate">{displayName}</p>
                <div className="flex items-center gap-1 text-[11px] mt-0.5 text-success">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-success" />
                  <span className="font-ui font-medium">
                    {isRecruiter ? 'Recruiter Account' : 'Rookie Account'}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-border/80 flex items-center justify-between gap-2 text-[11px] text-text-muted">
              <span className="font-ui truncate">
                {isRecruiter ? user.company || 'Hiring Team' : user.experience || 'Entry Level'}
              </span>
              <span className="font-mono text-[10px] shrink-0">
                {user.location ? user.location.split(',')[0] : 'Active'}
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-[var(--radius-md)] bg-surface-alt border border-border p-3 space-y-2">
            <p className="font-ui text-xs font-bold text-text">Sign in to RookieRise</p>
            <p className="font-ui text-[11px] text-text-muted leading-relaxed">
              Save roles, track applications, and message hiring teams directly.
            </p>
            <Link
              to="/login"
              className="mt-1 w-full inline-flex items-center justify-center rounded-[var(--radius-sm)] bg-primary text-white text-xs font-semibold py-2 hover:bg-primary-hover transition-colors"
            >
              Sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-text font-ui flex flex-col">
      {/* Top Sticky Workspace Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          {/* Left: Mobile Drawer Button + Brand */}
          <div className="flex items-center gap-3">
            <IconButton
              size="md"
              variant="ghost"
              className="md:hidden text-text-secondary"
              ariaLabel="Toggle navigation sidebar"
              onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </IconButton>

            <Link to="/" className="flex items-center gap-2.5 select-none">
              <BrandMark />
              <div className="flex flex-col">
                <span className="font-ui font-extrabold text-base tracking-tight text-text leading-none">
                  Rookie<span className="text-primary">Rise</span>
                </span>
                <span className="font-ui text-[10px] text-text-muted tracking-wider uppercase hidden sm:block mt-0.5">
                  {isRecruiter ? 'Recruiter Workspace' : 'Entry-Level Careers'}
                </span>
              </div>
            </Link>
          </div>

          {/* Right: Theme Toggle + Notifications + Account */}
          <div className="flex items-center gap-2.5">
            <IconButton
              size="md"
              variant="secondary"
              ariaLabel={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Light mode' : 'Dark mode'}
              onClick={toggleTheme}
            >
              <ThemeIcon isDarkMode={isDarkMode} />
            </IconButton>

            {user && <NotificationDropdown />}

            <div className="h-6 w-px bg-border hidden sm:block" />

            {user ? (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 pl-1 py-1 pr-2 rounded-[var(--radius-md)] hover:bg-surface-alt transition-colors cursor-pointer select-none border border-transparent hover:border-border"
                >
                  <Avatar
                    name={displayName}
                    src={user.profilePicture}
                    size="sm"
                    variant="brand"
                    className="rounded-full"
                  />
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="font-ui font-bold text-xs text-text leading-tight">
                      {displayName}
                    </span>
                    <span className="font-ui text-[11px] text-text-muted leading-tight">
                      {roleLabel}
                    </span>
                  </div>
                  <svg
                    className={`w-3.5 h-3.5 text-text-muted ml-0.5 transition-transform duration-200 ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface shadow-xl overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold text-text truncate">{displayName}</p>
                      <p className="text-xs text-text-muted">{roleLabel} account</p>
                    </div>

                    <div className="p-1.5">
                      <Link
                        to={`/profile/${user._id}`}
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text hover:bg-surface-alt transition-colors"
                      >
                        <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 12a4.5 4.5 0 100-9 4.5 4.5 0 000 9zm0 2c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5z" />
                        </svg>
                        Profile
                      </Link>

                      <Link
                        to={isRecruiter ? '/recruiter-dashboard' : '/dashboard'}
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text hover:bg-surface-alt transition-colors"
                      >
                        <svg className="w-4 h-4 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
                        </svg>
                        Dashboard
                      </Link>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={toggleTheme}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text hover:bg-surface-alt transition-colors"
                      >
                        <span className="text-text-secondary">
                          <ThemeIcon isDarkMode={isDarkMode} />
                        </span>
                        <span className="flex-1 text-left">Appearance</span>
                        <span
                          className={`relative w-9 h-5 rounded-full transition-colors ${
                            isDarkMode ? 'bg-primary' : 'bg-border-strong'
                          }`}
                          aria-hidden="true"
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                              isDarkMode ? 'translate-x-4' : ''
                            }`}
                          />
                        </span>
                      </button>
                    </div>

                    <div className="border-t border-border p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-danger hover:bg-danger-bg transition-colors"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 012 2v14a2 2 0 01-2 2h-6"
                          />
                        </svg>
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold text-text-secondary hover:text-text hover:bg-surface-alt transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-primary text-white hover:bg-primary-hover transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Workspace Body: Left Sidebar + Main Content */}
      <div className="flex flex-1">
        <aside className="hidden md:block w-60 shrink-0 border-r border-border bg-surface min-h-[calc(100vh-3.5rem)] sticky top-14 self-start">
          {sidebarContent}
        </aside>

        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-50 md:hidden backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed top-0 bottom-0 left-0 w-64 bg-surface z-50 shadow-xl md:hidden transform transition-transform duration-200 ease-in-out flex flex-col border-r border-border ${
            isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-14 px-4 flex items-center justify-between border-b border-border">
            <div className="flex items-center gap-2">
              <BrandMark size="sm" />
              <span className="font-ui font-extrabold text-sm text-text">
                Rookie<span className="text-primary">Rise</span>
              </span>
            </div>
            <IconButton
              size="sm"
              variant="ghost"
              ariaLabel="Close menu"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </IconButton>
          </div>
          <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
        </aside>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <ChatbotWidget />
    </div>
  );
}

export default MainLayout;
