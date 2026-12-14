import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useJobs } from '../contexts/JobsContext';
import { useAuth } from '../contexts/AuthContext';
import { useApplications } from '../contexts/ApplicationsContext';
import JobSkeletonCard from '../components/JobSkeletonCard';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';
import RiskBadge from '../components/RiskBadge';

const inputClass =
  'w-full rounded-[var(--radius-md)] border border-border bg-background px-3 py-2.5 text-xs text-text outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10';

const DOMAIN_PILLS = [
  { label: 'All Domains', value: '' },
  { label: 'BDE & Sales', value: 'BDE' },
  { label: 'Engineering', value: 'Developer' },
  { label: 'Design', value: 'Design' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Data & Analytics', value: 'Data' },
  { label: 'HR & Operations', value: 'Operations' },
  { label: 'Finance', value: 'Finance' },
];

function JobListingPage() {
  const navigate = useNavigate();
  const { jobs, fetchJobs, loading, error, totalPages, currentPage } = useJobs();
  const { user, toggleSaveJob } = useAuth();
  const { applications, fetchApplications } = useApplications();

  const [filters, setFilters] = useState({
    search: '',
    location: '',
    type: '',
    experience: '',
    verification: '',
  });

  const [page, setPage] = useState(1);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const buildQueryParams = (customFilters, pageNum) => {
    const params = { page: pageNum, limit: 12 };
    if (customFilters.search) params.search = customFilters.search;
    if (customFilters.location) params.location = customFilters.location;
    if (customFilters.type) params.type = customFilters.type;
    if (customFilters.experience) params.experience = customFilters.experience;
    if (customFilters.verification) params.verification = customFilters.verification;
    if (user?._id) params.userId = user._id;
    return params;
  };

  useEffect(() => {
    fetchJobs(buildQueryParams(filters, page));
    if (user?.type === 'rookie') {
      fetchApplications({ rookieId: user._id });
    }
  }, [page, user, fetchApplications]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs(buildQueryParams(filters, 1));
  };

  const handleDomainSelect = (domainValue) => {
    const nextFilters = { ...filters, search: domainValue };
    setFilters(nextFilters);
    setPage(1);
    fetchJobs(buildQueryParams(nextFilters, 1));
  };

  const handleReset = () => {
    const defaultFilters = { search: '', location: '', type: '', experience: '', verification: '' };
    setFilters(defaultFilters);
    setPage(1);
    fetchJobs(buildQueryParams(defaultFilters, 1));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 pb-16">
      {/* Page Header */}
      <div className="mb-6 pb-5 border-b border-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2 h-2 rounded-full bg-primary" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Discovery Feed
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-text tracking-tight">
            Explore Opportunities
          </h1>
          <p className="font-ui text-sm text-text-secondary mt-1">
            Recently posted entry-level openings across engineering, BDE, design, marketing, and operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-[var(--radius-md)] border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
            onClick={() => setIsFiltersOpen((prev) => !prev)}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z"
              />
            </svg>
            {isFiltersOpen ? 'Hide Filters' : 'Filters'}
          </button>
        </div>
      </div>

      {/* Domain Quick Filter Pills */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {DOMAIN_PILLS.map((pill) => {
          const isActive = filters.search.toLowerCase() === pill.value.toLowerCase();
          return (
            <button
              key={pill.label}
              type="button"
              onClick={() => handleDomainSelect(pill.value)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                isActive
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface text-text-secondary border-border hover:border-border-strong hover:text-text'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside className={`w-full lg:w-72 shrink-0 ${isFiltersOpen ? 'block' : 'hidden lg:block'}`}>
          <form
            onSubmit={handleSearch}
            className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs lg:sticky lg:top-20 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="font-ui text-sm font-bold text-text">Filters</h2>
              <button
                type="button"
                onClick={handleReset}
                className="font-ui text-xs font-semibold text-primary hover:underline"
              >
                Reset
              </button>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Keywords
              </label>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Role, BDE, React, Sales..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                placeholder="City or Remote"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Job Type
              </label>
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className={inputClass}
              >
                <option value="">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Experience
              </label>
              <select
                name="experience"
                value={filters.experience}
                onChange={handleFilterChange}
                className={inputClass}
              >
                <option value="">Any Experience</option>
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Trust Level
              </label>
              <select
                name="verification"
                value={filters.verification}
                onChange={handleFilterChange}
                className={inputClass}
              >
                <option value="">All Listings</option>
                <option value="low">Low Risk Only</option>
              </select>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Button type="submit" variant="primary" size="md" fullWidth>
                Apply Filters
              </Button>
              <Button type="button" variant="ghost" size="sm" fullWidth onClick={handleReset}>
                Clear All
              </Button>
            </div>
          </form>
        </aside>

        {/* Right Listings Column */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <JobSkeletonCard key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[var(--radius-lg)] border border-danger/30 bg-danger-bg p-8 text-center">
              <p className="font-ui text-sm font-medium text-danger mb-4">{error}</p>
              <Button variant="secondary" size="sm" onClick={handleReset}>
                Try Again
              </Button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-alt text-text-muted">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="m16 16 4 4" />
                </svg>
              </div>
              <h3 className="mt-3 font-ui text-sm font-bold text-text">No jobs found</h3>
              <p className="mt-1 font-ui text-xs text-text-muted max-w-sm mx-auto">
                {"We couldn't find any positions matching your current filters."}
              </p>
              <div className="mt-5">
                <Button variant="secondary" size="sm" onClick={handleReset}>
                  Clear Filters
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-1 text-xs text-text-muted">
                <p>
                  Showing <span className="font-number font-bold text-text">{jobs.length}</span> recent opportunities
                </p>
                <span className="font-mono text-[11px]">
                  Page {currentPage} of {totalPages || 1}
                </span>
              </div>

              <div className="space-y-3.5">
                {jobs.map((job) => {
                  const isSaved = user?.savedJobs?.includes(job._id);
                  const userApp = applications.find(
                    (a) => a.jobId?._id === job._id || a.jobId === job._id
                  );
                  const hasApplied = userApp && userApp.status !== 'rejected';
                  const isOwnerRecruiter =
                    user?.type === 'recruiter' && user?._id === job.recruiterId?._id;

                  const matchVariant =
                    job.matchPercentage >= 75
                      ? 'primary'
                      : job.matchPercentage >= 50
                      ? 'success'
                      : 'neutral';

                  return (
                    <article
                      key={job._id}
                      className="group rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs hover:border-border-strong transition-all duration-150"
                    >
                      {/* Top Row */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <Avatar
                            name={job.company || 'Company'}
                            src={job.recruiterId?.companyLogo}
                            size="lg"
                            variant="brand"
                            className="rounded-[var(--radius-md)]"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/jobs/${job._id}`}
                              className="font-ui font-bold text-base sm:text-lg text-text group-hover:text-primary transition-colors leading-snug block truncate"
                            >
                              {job.title}
                            </Link>
                            <p className="font-ui text-xs sm:text-sm text-text-secondary mt-0.5 truncate">
                              {job.company}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                              <span>{job.location || 'Remote'}</span>
                              <span className="w-1 h-1 rounded-full bg-border-strong" />
                              <span>{job.type}</span>
                              {job.experience && (
                                <>
                                  <span className="w-1 h-1 rounded-full bg-border-strong" />
                                  <span>{job.experience}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                          {job.riskAssessment && (
                            <RiskBadge level={job.riskAssessment.severity} size="xs" />
                          )}
                          {user?.type === 'rookie' && job.matchPercentage !== undefined && (
                            <Badge variant={matchVariant} size="md" dot>
                              <span className="font-number font-bold">{job.matchPercentage}%</span> Match
                            </Badge>
                          )}

                          {user?.type === 'rookie' && (
                            <IconButton
                              size="md"
                              variant="secondary"
                              active={isSaved}
                              ariaLabel={isSaved ? 'Remove saved job' : 'Save job'}
                              title={isSaved ? 'Saved' : 'Save job'}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleSaveJob(job._id);
                              }}
                            >
                              <svg
                                className={`w-4 h-4 ${isSaved ? 'fill-primary text-primary' : 'text-text-muted'}`}
                                fill={isSaved ? 'currentColor' : 'none'}
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
                                />
                              </svg>
                            </IconButton>
                          )}
                        </div>
                      </div>

                      {/* Description Snippet */}
                      <div
                        className="mt-3.5 text-xs sm:text-sm text-text-secondary line-clamp-2 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: job.description || 'No description provided.',
                        }}
                      />

                      {/* Requirements Preview */}
                      {job.requirements && job.requirements.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                          {job.requirements.slice(0, 5).map((req, idx) => (
                            <span
                              key={idx}
                              className="font-ui text-[11px] px-2 py-0.5 rounded-[var(--radius-sm)] bg-surface-alt text-text-secondary border border-border"
                            >
                              {req}
                            </span>
                          ))}
                          {job.requirements.length > 5 && (
                            <span className="font-mono text-[10px] text-text-muted">
                              +{job.requirements.length - 5}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Footer Bar */}
                      <div className="mt-4 pt-3.5 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 text-xs text-text-muted">
                          <span className="font-mono text-[11px]">
                            Posted{' '}
                            {job.postedDate
                              ? new Date(job.postedDate).toLocaleDateString()
                              : 'recently'}
                          </span>
                          {job.salary && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-border-strong" />
                              <span className="font-number font-semibold text-text">
                                {job.salary}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {user?.type === 'recruiter' ? (
                            isOwnerRecruiter ? (
                              <Link
                                to="/recruiter-dashboard"
                                className="inline-flex items-center justify-center px-4 py-2 rounded-[var(--radius-md)] border border-border bg-surface-alt text-xs font-semibold text-text hover:border-border-strong transition-colors"
                              >
                                Manage in Dashboard
                              </Link>
                            ) : (
                              <Link
                                to={`/jobs/${job._id}`}
                                className="inline-flex items-center justify-center px-4 py-2 rounded-[var(--radius-md)] border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
                              >
                                View Details
                              </Link>
                            )
                          ) : !user ? (
                            <>
                              <Link
                                to={`/jobs/${job._id}`}
                                className="inline-flex items-center justify-center px-3.5 py-2 rounded-[var(--radius-md)] border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
                              >
                                View Details
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate('/login', { state: { returnTo: `/jobs/${job._id}` } })
                                }
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[var(--radius-md)] bg-primary text-white hover:bg-primary-hover text-xs font-semibold transition-colors shadow-xs"
                              >
                                Apply Now &#8594;
                              </button>
                            </>
                          ) : hasApplied ? (
                            <Link
                              to={`/jobs/${job._id}`}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[var(--radius-md)] bg-success-bg text-success border border-success/25 text-xs font-bold"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                              </svg>
                              Applied
                            </Link>
                          ) : (
                            <Link
                              to={`/jobs/${job._id}`}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[var(--radius-md)] bg-primary text-white hover:bg-primary-hover text-xs font-semibold transition-colors shadow-xs"
                            >
                              View Details &amp; Apply &#8594;
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    &#8592; Previous
                  </Button>
                  <span className="px-3 font-mono text-xs text-text-muted">
                    Page <strong className="text-text">{currentPage}</strong> of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next &#8594;
                  </Button>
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
