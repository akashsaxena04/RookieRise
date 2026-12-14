import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useJobs } from '../contexts/JobsContext';
import { useApplications } from '../contexts/ApplicationsContext';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import { reportsAPI, aiAPI } from '../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import RiskBadge from '../components/RiskBadge';
import VerificationSummary from '../components/VerificationSummary';
import ReportListingModal from '../components/ReportListingModal';

function JobDetailPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { getJobById } = useJobs();
  const { applyToJob, loading: applyLoading, applications, fetchApplications } = useApplications();
  const { user, toggleSaveJob } = useAuth();
  const { createConversation, loading: chatLoading } = useChat();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [reportCount, setReportCount] = useState(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [draftingPitch, setDraftingPitch] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const result = await getJobById(jobId);
        if (result.success) {
          setJob(result.job);
        } else {
          setError('Job not found');
        }
      } catch (err) {
        setError('Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    const fetchReports = async () => {
      const res = await reportsAPI.getJobReportCount(jobId);
      if (res.success) {
        setReportCount(res.count || 0);
      }
    };
    fetchJob();
    fetchReports();
    if (user?.type === 'rookie') {
      fetchApplications({ rookieId: user._id });
    }
  }, [jobId, getJobById, user, fetchApplications]);

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSuccessMessage('');

    if (!coverLetter.trim()) {
      setSubmitError('Please write a cover letter');
      return;
    }

    const recruiterIdStr =
      typeof job.recruiterId === 'object' ? job.recruiterId._id : job.recruiterId;
    const result = await applyToJob(user._id, job._id, coverLetter, recruiterIdStr);
    if (result.success !== false) {
      setSuccessMessage('Application submitted successfully! Redirecting...');
      setCoverLetter('');
      setShowApplyForm(false);
      setTimeout(() => navigate('/dashboard'), 1800);
    } else {
      setSubmitError(result.error || 'Failed to submit application');
    }
  };

  const isSaved = user?.savedJobs?.includes(job?._id);

  const handleSaveJob = async () => {
    const res = await toggleSaveJob(job._id);
    if (res.success) {
      toast.success(isSaved ? 'Removed from saved jobs' : 'Job saved successfully');
    } else {
      toast.error(res.error || 'Failed to save job');
    }
  };

  const handleChat = async () => {
    if (!user) {
      navigate('/login', { state: { returnTo: `/jobs/${job._id}` } });
      return;
    }
    const recruiterIdStr =
      typeof job.recruiterId === 'object' ? job.recruiterId._id : job.recruiterId;
    const res = await createConversation([user._id, recruiterIdStr]);
    if (res.success !== false) {
      navigate('/chat');
    } else {
      toast.error(res.error || 'Failed to start conversation');
    }
  };

  const handleOpenReport = () => {
    if (!user) {
      navigate('/login', { state: { returnTo: `/jobs/${job._id}` } });
      return;
    }
    setIsReportModalOpen(true);
  };

  const handleDraftPitch = async () => {
    setDraftingPitch(true);
    setSubmitError('');
    try {
      const res = await aiAPI.draftPitch(job._id);
      if (res.success && res.draft) {
        setCoverLetter(res.draft);
        toast.success('AI pitch drafted! Review and customize before submitting.');
      } else {
        setSubmitError(res.error || 'Could not draft pitch.');
      }
    } finally {
      setDraftingPitch(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner message="Loading job details..." />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Card padding="lg">
          <p className="font-ui text-sm font-bold text-danger mb-4">{error || 'Job not found'}</p>
          <Button variant="secondary" size="sm" onClick={() => navigate('/jobs')}>
            &#8592; Back to Jobs
          </Button>
        </Card>
      </div>
    );
  }

  const recruiter = typeof job.recruiterId === 'object' ? job.recruiterId : {};
  const companyName = recruiter.company || job.companyName || job.company || 'Company';
  const userApp = applications.find((a) => a.jobId?._id === job._id || a.jobId === job._id);
  const hasApplied = userApp && userApp.status !== 'rejected';

  // Transparent deterministic skill breakdown for rookies
  const requiredSkills = Array.isArray(job.requirements) ? job.requirements : [];
  const userSkillSet = new Set(
    (user?.skills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean)
  );
  const isRookieWithSkills = user?.type === 'rookie' && userSkillSet.size > 0;
  const matchedSkills = isRookieWithSkills
    ? requiredSkills.filter((s) => userSkillSet.has(String(s).trim().toLowerCase()))
    : [];
  const missingSkills = isRookieWithSkills
    ? requiredSkills.filter((s) => !userSkillSet.has(String(s).trim().toLowerCase()))
    : [];
  const skillCoveragePct =
    isRookieWithSkills && requiredSkills.length > 0
      ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
      : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 pb-20">
      {/* Breadcrumb / Back */}
      <div className="mb-5">
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="inline-flex items-center gap-2 font-ui text-xs font-semibold text-text-secondary hover:text-primary transition-colors"
        >
          <span>&#8592;</span>
          <span>Back to Opportunities</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Role Overview Card */}
          <Card padding="none" className="overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-border">
              <div className="flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar
                    name={companyName}
                    src={recruiter.companyLogo}
                    size="lg"
                    className="rounded-[var(--radius-md)]"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                        Open Position
                      </span>
                      {job.riskAssessment && (
                        <RiskBadge level={job.riskAssessment.severity} size="xs" />
                      )}
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl text-text leading-tight">
                      {job.title}
                    </h1>
                    <p className="font-ui text-sm font-medium text-text-secondary mt-1">
                      {companyName} &middot; {job.location || 'Remote'}
                    </p>
                    <p className="font-mono text-[11px] text-text-muted mt-1">
                      Posted{' '}
                      {job.postedDate
                        ? new Date(job.postedDate).toLocaleDateString()
                        : 'recently'}
                    </p>
                  </div>
                </div>

                {job.salary && (
                  <div className="text-left sm:text-right shrink-0">
                    <span className="font-number font-bold text-lg text-text block">
                      {job.salary}
                    </span>
                    <span className="font-ui text-[11px] text-text-muted">Estimated Pay</span>
                  </div>
                )}
              </div>

              {/* Metadata Strip */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-[var(--radius-md)] bg-surface-alt border border-border">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Job Type
                  </span>
                  <span className="font-ui text-xs font-bold text-text mt-0.5 block">
                    {job.type || 'Not specified'}
                  </span>
                </div>
                <div className="sm:border-l sm:border-border sm:pl-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Experience Level
                  </span>
                  <span className="font-ui text-xs font-bold text-text mt-0.5 block">
                    {job.experience || 'Entry Level'}
                  </span>
                </div>
                <div className="sm:border-l sm:border-border sm:pl-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Location
                  </span>
                  <span className="font-ui text-xs font-bold text-text mt-0.5 block">
                    {job.location || 'Remote'}
                  </span>
                </div>
              </div>
            </div>

            {/* Description & Skills */}
            <div className="p-5 sm:p-6 space-y-6">
              <section>
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  About This Position
                </h2>
                <div
                  className="prose prose-sm max-w-none font-ui text-text-secondary leading-relaxed dark:prose-invert"
                  dangerouslySetInnerHTML={{
                    __html: job.description || 'No description provided.',
                  }}
                />
              </section>

              {requiredSkills.length > 0 && (
                <section className="pt-5 border-t border-border space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted">
                      Required Skills
                    </h2>
                    {skillCoveragePct !== null && (
                      <span className="font-mono text-xs font-bold text-primary">
                        {matchedSkills.length} / {requiredSkills.length} MATCHED ({skillCoveragePct}%)
                      </span>
                    )}
                  </div>

                  {skillCoveragePct !== null && (
                    <div className="w-full h-2 rounded-full bg-surface-alt border border-border overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${skillCoveragePct}%` }}
                      />
                    </div>
                  )}

                  {isRookieWithSkills ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {matchedSkills.map((skill, idx) => (
                          <span
                            key={`m-${idx}`}
                            className="inline-flex items-center gap-1.5 font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-rose-soft text-primary border border-primary/30 font-semibold"
                          >
                            <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            {skill}
                          </span>
                        ))}
                        {missingSkills.map((skill, idx) => (
                          <span
                            key={`u-${idx}`}
                            className="inline-flex items-center font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-surface-alt/70 text-text-muted border border-dashed border-border"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                      {missingSkills.length > 0 && (
                        <p className="font-ui text-[11px] text-text-muted">
                          Missing skills do not block your application submission.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {requiredSkills.map((skill, idx) => (
                        <Badge key={idx} variant="primary" size="md" dot>
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </Card>

          {/* Automated Trust & Verification Summary */}
          {job.riskAssessment && (
            <VerificationSummary
              riskAssessment={job.riskAssessment}
              reportCount={reportCount}
            />
          )}

          {/* Company Profile & Culture Card */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted block">
                  Employer Profile
                </span>
                <h2 className="font-display text-xl text-text mt-0.5">
                  About {companyName}
                </h2>
              </div>
            </div>

            {recruiter.companyDescription ? (
              <p className="font-ui text-sm text-text-secondary leading-relaxed">
                {recruiter.companyDescription}
              </p>
            ) : (
              <p className="font-ui text-sm text-text-muted italic">
                No detailed description provided by the recruiter.
              </p>
            )}

            {recruiter.companyCulture && (
              <div className="rounded-[var(--radius-md)] bg-surface-alt border border-border p-4">
                <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
                  Our Culture
                </h3>
                <p className="font-ui text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {recruiter.companyCulture}
                </p>
              </div>
            )}

            {recruiter.perks && recruiter.perks.length > 0 && (
              <div className="pt-2">
                <h3 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-2.5">
                  Perks &amp; Benefits
                </h3>
                <div className="flex flex-wrap gap-2">
                  {recruiter.perks.map((perk, i) => (
                    <Badge key={i} variant="neutral" size="md">
                      {perk}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right Sticky Action Sidebar */}
        <aside className="lg:col-span-4">
          <Card padding="lg" className="lg:sticky lg:top-20 space-y-5">
            {user?.type === 'recruiter' ? (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary block">
                    Recruiter View
                  </span>
                  <h3 className="font-display text-xl text-text mt-1">Listing Overview</h3>
                  <p className="font-ui text-xs text-text-secondary mt-1 leading-relaxed">
                    You are viewing this position with a recruiter account.
                  </p>
                </div>
                {user?._id === job.recruiterId?._id && (
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => navigate('/recruiter-dashboard')}
                  >
                    Manage in Dashboard
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary block">
                    Application
                  </span>
                  <h3 className="font-display text-xl text-text mt-1">Ready to apply?</h3>
                  <p className="font-ui text-xs text-text-secondary mt-1 leading-relaxed">
                    Submit a focused cover note to {companyName}.
                  </p>
                </div>

                {successMessage && (
                  <div className="rounded-[var(--radius-md)] border border-success/30 bg-success-bg px-3.5 py-3 text-xs font-semibold text-success">
                    {successMessage}
                  </div>
                )}

                {!showApplyForm ? (
                  <div className="space-y-2.5">
                    {!user ? (
                      <Button
                        variant="primary"
                        fullWidth
                        onClick={() =>
                          navigate('/login', { state: { returnTo: `/jobs/${job._id}` } })
                        }
                      >
                        Apply Now &#8594;
                      </Button>
                    ) : hasApplied ? (
                      <div className="w-full py-2.5 px-4 rounded-[var(--radius-md)] bg-success-bg text-success border border-success/30 text-xs font-bold flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        Application Active
                      </div>
                    ) : (
                      <Button variant="primary" fullWidth onClick={() => setShowApplyForm(true)}>
                        Apply Now &#8594;
                      </Button>
                    )}

                    {user && (
                      <Button variant="secondary" fullWidth onClick={handleSaveJob}>
                        {isSaved ? 'Saved to Bookmarks' : 'Save Job'}
                      </Button>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-3.5">
                    {submitError && (
                      <div className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-3 py-2.5 text-xs text-danger">
                        {submitError}
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label className="block font-ui text-xs font-semibold text-text">
                          Pitch Yourself (Cover Letter)
                        </label>
                        <button
                          type="button"
                          onClick={handleDraftPitch}
                          disabled={draftingPitch || applyLoading}
                          className="font-ui text-[11px] font-bold text-primary hover:underline disabled:opacity-50"
                        >
                          {draftingPitch ? 'Drafting...' : 'Draft with AI'}
                        </button>
                      </div>
                      <textarea
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Tell the recruiter why you're a great fit..."
                        className="w-full p-3 bg-background border border-border rounded-[var(--radius-md)] focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none resize-none min-h-[140px] text-xs text-text placeholder:text-text-muted"
                        disabled={applyLoading || draftingPitch}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => setShowApplyForm(false)}
                        disabled={applyLoading}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        className="flex-[2]"
                        disabled={applyLoading}
                      >
                        {applyLoading ? 'Submitting...' : 'Submit Application'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-border text-center space-y-2.5">
              <p className="font-ui text-xs text-text-muted">Have questions about the role?</p>
              <Button
                variant="soft"
                size="sm"
                fullWidth
                onClick={handleChat}
                disabled={chatLoading}
              >
                Message {recruiter.name?.split(' ')[0] || 'Recruiter'}
              </Button>

              <button
                type="button"
                onClick={handleOpenReport}
                className="w-full pt-1 font-ui text-[11px] font-semibold text-text-muted hover:text-danger transition-colors"
              >
                Report suspicious listing
              </button>
            </div>
          </Card>
        </aside>
      </div>

      <ReportListingModal
        jobId={job._id}
        jobTitle={`${job.title} · ${companyName}`}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onReported={() => setReportCount((c) => c + 1)}
      />
    </div>
  );
}

export default JobDetailPage;
