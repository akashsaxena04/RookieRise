import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import { applicationsAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import ReactPlayer from 'react-player';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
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
        const result = await fetch('/api/applications/recruiter/analytics', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }).then((res) => res.json());

        if (result.success !== false) {
          setAnalytics(result.stats || result);
        } else {
          toast.error(result.error || 'Failed to fetch analytics');
        }
      } catch (err) {
        setAnalytics(null);
      } finally {
        setLoading(false);
      }
    };

    const fetchApps = async () => {
      try {
        const res = await applicationsAPI.getApplications({ recruiterId: user._id });
        if (res.success) {
          setApplications(
            res.applications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          );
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
        setApplications(
          applications.map((app) => (app._id === appId ? { ...app, status: newStatus } : app))
        );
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

  const stats = analytics || {
    totalJobs: 0,
    totalApplicants: 0,
    shortlisted: 0,
    offers: 0,
    applicationsByJob: [],
  };
  const applicationsByJob = stats.applicationsByJob || [];

  const barChartData = {
    labels: applicationsByJob.map((job) =>
      job.title.length > 15 ? job.title.substring(0, 15) + '...' : job.title
    ),
    datasets: [
      {
        label: 'Applicants',
        data: applicationsByJob.map((job) => job.count),
        backgroundColor: '#7a1f3d',
        hoverBackgroundColor: '#641831',
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const lineChartData = {
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
    datasets: [
      {
        label: 'Engagement Rate',
        data: [0, 0, 0, 0],
        borderColor: '#a43d5b',
        backgroundColor: 'rgba(164, 61, 91, 0.14)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const doughnutData = {
    labels: ['Pending', 'Shortlisted', 'Offers / Other'],
    datasets: [
      {
        data: [
          Math.max(0, stats.totalApplicants - (stats.shortlisted || 0) - (stats.offers || 0)),
          stats.shortlisted || 0,
          stats.offers || 0,
        ],
        backgroundColor: ['#7a1f3d', '#176b43', '#c48716'],
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { x: { grid: { display: false } }, y: { display: false } },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { boxWidth: 10, padding: 12, font: { family: "'Manrope', sans-serif", size: 11 } },
      },
    },
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 pb-20 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-border flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            name={user?.company || user?.name || 'Company'}
            src={user?.companyLogo}
            size="xl"
            className="rounded-[var(--radius-lg)]"
          />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-block w-2 h-2 rounded-full bg-success" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Recruiter Dashboard
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-text tracking-tight">
              {user?.company || 'Command Center'}
            </h1>
            <p className="font-ui text-xs sm:text-sm text-text-secondary mt-0.5">
              Review incoming pitches, manage active roles, and connect with shortlisted rookies.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/post-job">
            <Button variant="primary" size="md">
              + Post New Job
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Listings" value={stats.totalJobs} description="Published roles" />
        <StatCard label="Total Applicants" value={stats.totalApplicants} description="Submissions received" />
        <StatCard label="Shortlisted" value={stats.shortlisted} description="Candidates in review" />
        <StatCard label="Offers Given" value={stats.offers} description="Completed hires" />
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted block">
                Listing Analytics
              </span>
              <h2 className="font-ui font-extrabold text-lg text-text mt-0.5">Job Performance</h2>
              <p className="font-ui text-xs text-text-secondary mt-0.5">
                Applicants per active job listing
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-text-muted">
                Loading analytics...
              </div>
            ) : applicationsByJob.length > 0 ? (
              <Bar
                data={barChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { grid: { color: 'rgba(113, 99, 106, 0.12)' }, beginAtZero: true },
                    x: { grid: { display: false } },
                  },
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-border bg-surface-alt/50 text-text-muted">
                <span className="font-ui text-xs font-semibold">No applicant data available yet.</span>
              </div>
            )}
          </div>
        </Card>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card padding="lg" className="flex-1">
            <h2 className="font-ui font-extrabold text-base text-text">Applicant Pipeline</h2>
            <p className="font-ui text-xs text-text-secondary mt-0.5 mb-4">
              Status distribution across all jobs
            </p>
            <div className="h-[170px] w-full relative">
              <Doughnut data={doughnutData} options={pieOptions} />
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="font-ui font-extrabold text-base text-text">Platform Visibility</h2>
            <p className="font-ui text-xs text-text-secondary mt-0.5 mb-3">
              Listing engagement trend
            </p>
            <div className="h-[95px] w-full">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Tools */}
      <section className="space-y-3">
        <h2 className="font-ui font-extrabold text-base text-text">Recruiter Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Manage Listings', desc: 'Browse and inspect active jobs', link: '/jobs', tag: 'Jobs' },
            { title: 'Company Culture', desc: 'Update perks and company bio', link: `/profile/${user?._id}`, tag: 'Profile' },
            { title: 'Direct Messages', desc: 'Chat with shortlisted rookies', link: '/chat', tag: 'Inbox' },
            { title: 'Publish Role', desc: 'Create a new entry-level job', link: '/post-job', tag: 'New' },
          ].map((tool) => (
            <Link key={tool.title} to={tool.link} className="block group">
              <Card variant="interactive" padding="md" className="h-full">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="primary" size="xs">
                    {tool.tag}
                  </Badge>
                  <span className="text-xs text-text-muted group-hover:text-primary transition-colors">
                    &rarr;
                  </span>
                </div>
                <h3 className="font-ui font-bold text-sm text-text group-hover:text-primary transition-colors">
                  {tool.title}
                </h3>
                <p className="font-ui text-xs text-text-secondary mt-1">{tool.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Received Applications Review Panel */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-ui font-extrabold text-lg text-text">Rookie Applications</h2>
            <p className="font-ui text-xs text-text-secondary">
              Review candidate cover notes, video pitches, and update hiring status.
            </p>
          </div>
          <Badge variant="neutral" size="md">
            {applications.length} total
          </Badge>
        </div>

        <Card padding="lg">
          {applications.length === 0 ? (
            <div className="rounded-[var(--radius-md)] border border-dashed border-border py-12 px-4 text-center">
              <p className="font-ui text-sm font-bold text-text">No applications received yet</p>
              <p className="font-ui text-xs text-text-muted mt-1 max-w-md mx-auto">
                When a rookie pitches themselves to your job listings, they will appear here for review.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app._id}
                  className="rounded-[var(--radius-lg)] border border-border bg-surface-alt/40 p-5 flex flex-col lg:flex-row gap-6 items-start"
                >
                  {/* Candidate Info */}
                  <div className="flex items-center gap-3.5 lg:w-1/4 shrink-0">
                    <Avatar
                      name={app.rookieId?.name || 'Applicant'}
                      src={app.rookieId?.profilePicture}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h3 className="font-ui font-bold text-sm text-text truncate">
                        {app.rookieId?.name || 'Applicant'}
                      </h3>
                      <p className="font-mono text-[11px] text-text-muted uppercase tracking-wider mt-0.5 truncate">
                        {app.jobId?.title || 'Unknown Job'}
                      </p>
                    </div>
                  </div>

                  {/* Cover Letter + Video Pitch */}
                  <div className="lg:w-1/2 w-full space-y-3">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted block">
                      Candidate Pitch
                    </span>
                    <p className="font-ui text-xs sm:text-sm text-text-secondary leading-relaxed bg-surface p-3.5 rounded-[var(--radius-md)] border border-border italic">
                      &ldquo;{app.coverletter}&rdquo;
                    </p>
                    {app.rookieId?.videoPitch && (
                      <div className="rounded-[var(--radius-md)] overflow-hidden border border-border bg-black aspect-video w-full relative">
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

                  {/* Actions */}
                  <div className="lg:w-1/4 w-full flex flex-col gap-3 lg:border-l lg:border-border lg:pl-5 pt-3 lg:pt-0 border-t lg:border-t-0 border-border">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        Status
                      </span>
                      <Badge variant={appStatusVariant[app.status] || 'neutral'} size="sm" dot>
                        {app.status}
                      </Badge>
                    </div>

                    {app.status === 'applied' ? (
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleUpdateStatus(app._id, 'shortlisted')}
                        >
                          Shortlist
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleUpdateStatus(app._id, 'rejected')}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : app.status === 'shortlisted' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        onClick={() => handleMessageCandidate(app.rookieId?._id)}
                      >
                        Message Candidate
                      </Button>
                    ) : null}

                    {app.rookieId?._id && (
                      <Link
                        to={`/profile/${app.rookieId._id}`}
                        className="text-center font-ui text-xs font-semibold text-primary hover:underline pt-1"
                      >
                        View Full Profile &rarr;
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}

export default RecruiterDashboardPage;
