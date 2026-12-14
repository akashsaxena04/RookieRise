import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { notificationsAPI } from '../services/api';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';
import IconButton from './ui/IconButton';

const SOCKET_URL =
  process.env.REACT_APP_SOCKET_URL ||
  (process.env.REACT_APP_API_URL
    ? process.env.REACT_APP_API_URL.replace('/api', '')
    : 'http://localhost:5000');

function NotificationDropdown() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!user || (!user._id && !user.id)) return;
    const userId = user._id || user.id;

    const fetchInitial = async () => {
      const result = await notificationsAPI.getNotifications(userId);
      if (result.success !== false) {
        const data = result.notifications || result;
        if (Array.isArray(data)) {
          setNotifications(data);
          setUnreadCount(data.filter((n) => !n.read).length);
        }
      }
    };

    fetchInitial();

    const socket = io(SOCKET_URL);
    socket.on('connect', () => {
      socket.emit('join_room', userId);
    });

    socket.on('new_notification', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      socket.close();
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const markAsRead = async (notificationId) => {
    const result = await notificationsAPI.markAsRead(notificationId);
    if (result.success !== false) {
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <IconButton
          size="md"
          variant="secondary"
          ariaLabel="Notifications"
          title="Notifications"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <svg
            className="w-4 h-4 text-text-secondary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
            />
          </svg>
        </IconButton>

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary ring-2 ring-surface" />
        )}
      </div>

      {isOpen && (
        <div className="absolute right-0 top-full mt-3 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-border bg-surface shadow-xl overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <h3 className="text-sm font-semibold text-text">Notifications</h3>
              <p className="text-xs text-text-muted mt-0.5">
                {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
              </p>
            </div>
          </div>

          <div className="max-h-[360px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface-alt">
                  <svg
                    className="h-5 w-5 text-text-muted"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-text">No notifications yet</p>
                <p className="text-xs text-text-muted mt-1">
                  Updates on your applications will appear here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => !n.read && markAsRead(n._id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !n.read) {
                      markAsRead(n._id);
                    }
                  }}
                  className={`flex gap-3 px-4 py-3 border-b border-border last:border-0 transition-colors cursor-pointer ${
                    !n.read ? 'bg-primary/5' : 'hover:bg-surface-alt'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs leading-5 text-text break-words">{n.message}</p>
                      {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary mt-1.5" />}
                    </div>
                    <p className="mt-1.5 text-[11px] font-mono text-text-muted">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-border bg-surface-alt/50 text-center">
            <Link
              to={user?.type === 'recruiter' ? '/recruiter-dashboard' : '/dashboard'}
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-primary hover:underline"
            >
              View activity in Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
