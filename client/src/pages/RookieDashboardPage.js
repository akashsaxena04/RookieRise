import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useApplications } from '../contexts/ApplicationsContext';
import { usersAPI } from '../services/api';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const appStatusVariant = {
  shortlisted: 'success',
  rejected: 'danger',
  applied: 'primary',
};

function StatCard({ label, value, description }) {
  return (
    <Card padding="md" className="min-w-0">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted sm:text-xs">
        {label}
      </p>
      <p className="mt-2.5 font-display text-3xl text-text sm:text-4xl leading-none">
        {value}
      </p>
      <p className="mt-2 font-ui text-xs text-text-secondary">{description}</p>
    </Card>
  );
}

function RookieDashboardPage() {
  const { user } = useAuth();
  const { applications, fetchApplications } = useApplications();
  const [loading, setLoading] = useState(true);
  const [savedJobs, setSavedJobs] = useState([]);

  useEffect(() => {
    const loadApplications = async () => {
      await fetchApplications({ rookieId: user._id });
      setLoading(false);
    };
    const fetchSavedJobs = async () => {
      try {
        const data = await usersAPI.getSavedJobs(user._id);
        if (data.success) {
          setSavedJobs(data.savedJobs);
        }
      } catch (err) {}
    };
    loadApplications();
    fetchSavedJobs();
  }, [user._id, fetchApplications]);

  const appliedCount = applications.length;
  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;
  const rejectedCount = applications.filter((a) => a.status === 'rejected').length;
  const pendingCount = Math.max(0, appliedCount - shortlistedCount - rejectedCount);

  const doughnutData = {
    labels: ['In Review', 'Shortlisted', 'Rejected'],
    datasets: [
      {
        data: [pendingCount, shortlistedCount, rejectedCount],
        backgroundColor: ['#7a1f3d', '#176b43', '#c94343'],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const lineData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Profile Views',
        data: [0, 0, 0, 0, 0, 0, 0],
        borderColor: '#a43d5b',
        backgroundColor: 'rgba(164, 61, 91, 0.14)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#7a1f3d',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 10, padding: 16, font: { family: "'Manrope', sans-serif", size: 12 } },
      },
    },
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: 'rgba(113, 99, 106, 0.12)' }, beginAtZero: true },
    },
    plugins: {
      legend: { display: false },
    },
  };

  const firstName = user?.name?.split(' ')[0] || 'Rookie';

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 pb-20 space-y-6">
      {/* Page Header */}
      <div className="pb-5 border-b border-border flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2 h-2 rounded-full bg-primary" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Rookie Dashboard
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-text tracking-tight">
            Welcome back, {firstName}.
          </h1>
          <p className="font-ui text-sm text-text-secondary mt-1">
            Track your applications, saved roles, and shortlist momentum.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/jobs">
            <Button variant="primary" size="md">
              Browse Open Roles &rarr;
            </Button>
          </Link>
          <Link to={`/profile/${user?._id}`}>
            <Button variant="secondary" size="md">
              Update Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Applied" value={appliedCount} description="Submitted applications" />
        <StatCard label="Shortlisted" value={shortlistedCount} description="Moved forward by teams" />
        <StatCard label="In Review" value={pendingCount} description="Awaiting recruiter action" />
        <StatCard label="Rejected" value={rejectedCount} description="Closed applications" />
      </div>

      {/* Analytics + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Analytics */}
        <div className="lg:col-span-8 space-y-6">
          <Card padding="lg" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary block">
                  Pipeline Overview
                </span>
                <h2 className="font-ui font-extrabold text-lg text-text mt-0.5">
                  Application Health
                </h2>
                <p className="font-ui text-xs text-text-secondary mt-1.5 leading-relaxed">
                  A breakdown of where your submitted applications currently stand across active listings.
                </p>
              </div>

              <div className="rounded-[var(--radius-md)] bg-rose-soft/60 border border-primary/20 p-3.5">
                <p className="font-ui text-xs text-text leading-relaxed">
                  Shortlist rate:{' '}
                  <strong className="font-number text-primary">
                    {((shortlistedCount / (appliedCount || 1)) * 100).toFixed(0)}%
                  </strong>
                  . Adding skills and a 60-second video pitch helps recruiters evaluate faster.
                </p>
              </div>
            </div>

            <div className="h-60 w-full relative">
              {appliedCount === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-border bg-surface-alt/50 text-text-muted">
                  <span className="font-ui text-xs font-semibold">No application data yet</span>
                </div>
              ) : (
                <Doughnut data={doughnutData} options={chartOptions} />
              )}
            </div>
          </Card>

          <Card padding="lg">
            <div className="mb-4">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted block">
                Weekly Activity
              </span>
              <h2 className="font-ui font-extrabold text-lg text-text mt-0.5">
                Profile Momentum
              </h2>
              <p className="font-ui text-xs text-text-secondary mt-0.5">
                Recruiter profile visibility over the past 7 days.
              </p>
            </div>
            <div className="h-56 w-full">
              <Line data={lineData} options={lineOptions} />
            </div>
          </Card>
        </div>

        {/* Right Column: Recent Applications */}
        <div className="lg:col-span-4">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h2 className="font-ui font-extrabold text-base text-text">Recent Activity</h2>
                <p className="font-ui text-xs text-text-muted">Latest application updates</p>
              </div>
              <Badge variant="neutral" size="xs">
                {applications.length}
              </Badge>
            </div>

            {loading ? (
              <div className="py-10 text-center text-xs text-text-muted">Loading...</div>
            ) : applications.length === 0 ? (
              <div className="rounded-[var(--radius-md)] border border-dashed border-border p-6 text-center space-y-3">
                <p className="font-ui text-xs text-text-muted">
                  You haven&apos;t applied to any jobs yet.
                </p>
                <Link to="/jobs">
                  <Button variant="secondary" size="sm">
                    Browse Jobs
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 5).map((app) => (
                  <div
                    key={app._id}
                    className="rounded-[var(--radius-md)] border border-border bg-surface-alt/40 p-3.5 hover:border-border-strong transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-ui font-bold text-xs text-text truncate">
                        {app.jobId?.title || 'Application'}
                      </h3>
                      <Badge variant={appStatusVariant[app.status] || 'neutral'} size="xs" dot>
                        {app.status ? app.status.charAt(0).toUpperCase() + app.status.slice(1) : 'Applied'}
                      </Badge>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-text-muted">
                      <span className="truncate">{app.jobId?.companyName || app.jobId?.company || 'Company'}</span>
                      <span className="font-mono shrink-0">
                        {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                    {app.jobId?._id && (
                      <Link
                        to={`/jobs/${app.jobId._id}`}
                        className="mt-2.5 inline-flex items-center gap-1 font-ui text-[11px] font-semibold text-primary hover:underline"
                      >
                        View Job Listing &rarr;
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Saved Jobs Section */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-ui font-extrabold text-lg text-text">Saved Opportunities</h2>
            <p className="font-ui text-xs text-text-secondary">
              Roles you bookmarked to review and apply to later.
            </p>
          </div>
          <Link to="/jobs" className="font-ui text-xs font-semibold text-primary hover:underline">
            Explore more &rarr;
          </Link>
        </div>

        {savedJobs.length === 0 ? (
          <Card padding="lg" className="text-center border-dashed">
            <p className="font-ui text-sm font-bold text-text">No jobs saved yet</p>
            <p className="font-ui text-xs text-text-muted mt-1 max-w-md mx-auto">
              Bookmark roles from the job discovery feed to keep track of them here.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedJobs.map((job) => (
              <Link key={job._id} to={`/jobs/${job._id}`} className="block group">
                <Card variant="interactive" padding="md" className="h-full flex flex-col justify-between">
                  <div>
                    <h3 className="font-ui font-bold text-sm text-text group-hover:text-primary transition-colors truncate">
                      {job.title}
                    </h3>
                    <p className="font-ui text-xs text-text-secondary mt-0.5 truncate">
                      {job.recruiterId?.company || job.companyName || job.company}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
                    <Badge variant="neutral" size="xs">
                      {job.location || 'Remote'}
                    </Badge>
                    <span className="font-ui font-semibold text-primary">View Role &rarr;</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default RookieDashboardPage;
