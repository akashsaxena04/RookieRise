import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { experiencesAPI } from '../services/api';
import { toast } from 'react-toastify';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const STATUS_OPTIONS = [
  { label: 'All experiences', value: '' },
  { label: 'Applied', value: 'applied' },
  { label: 'Interviewed', value: 'interviewed' },
  { label: 'Offered', value: 'offered' },
  { label: 'Working', value: 'working' },
  { label: 'Completed', value: 'completed' },
  { label: 'Rejected', value: 'rejected' },
];

const inputClass =
  'w-full rounded-[var(--radius-md)] border border-border bg-background px-3.5 py-2.5 text-sm text-text outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10';

function getSentiment(rating) {
  if (!rating) return { label: 'Unrated', variant: 'neutral' };
  if (rating >= 4) return { label: 'Positive', variant: 'success' };
  if (rating === 3) return { label: 'Neutral', variant: 'warning' };
  return { label: 'Negative', variant: 'danger' };
}

function StarRating({ rating }) {
  if (!rating) return <span className="font-ui text-xs text-text-muted">No rating</span>;
  return (
    <div className="inline-flex items-center gap-0.5 text-amber-500 text-sm" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rating ? 'text-amber-500' : 'text-border-strong'}>
          &#9733;
        </span>
      ))}
    </div>
  );
}

function ExperiencesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedItem, setSelectedItem] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const [formState, setFormState] = useState({
    companyName: '',
    roleTitle: '',
    employmentStatus: 'interviewed',
    rating: '5',
    experience: '',
    improvements: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  const loadExperiences = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (statusFilter) params.status = statusFilter;
    const res = await experiencesAPI.getExperiences(params);
    if (res.success) {
      setExperiences(res.experiences || []);
    }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    loadExperiences();
  }, [loadExperiences]);

  const handleOpenShare = () => {
    if (!user) {
      navigate('/login', { state: { returnTo: '/experiences' } });
      return;
    }
    setIsShareOpen(true);
  };

  const handleCreateExperience = async (e) => {
    e.preventDefault();
    if (!formState.companyName.trim() || !formState.roleTitle.trim() || !formState.experience.trim()) {
      toast.error('Please fill in company, role, and your experience.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await experiencesAPI.createExperience(formState);
      if (res.success) {
        toast.success('Thank you for sharing your experience.');
        setExperiences((prev) => [res.experience, ...prev]);
        setIsShareOpen(false);
        setFormState({
          companyName: '',
          roleTitle: '',
          employmentStatus: 'interviewed',
          rating: '5',
          experience: '',
          improvements: '',
        });
      } else {
        toast.error(res.error || 'Could not save experience.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecruiterReply = async (e) => {
    e.preventDefault();
    if (!selectedItem || !replyText.trim()) return;
    setReplying(true);
    try {
      const res = await experiencesAPI.replyToExperience(selectedItem._id, replyText);
      if (res.success) {
        toast.success('Reply posted.');
        setSelectedItem(res.experience);
        setExperiences((prev) =>
          prev.map((item) => (item._id === res.experience._id ? res.experience : item))
        );
        setReplyText('');
      } else {
        toast.error(res.error || 'Failed to post reply.');
      }
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 pb-20 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2 h-2 rounded-full bg-primary" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Community Voices
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-text tracking-tight">
            Candidate Experiences
          </h1>
          <p className="font-ui text-sm text-text-secondary mt-1">
            Honest interview and early-career workplace feedback shared by rookies.
          </p>
        </div>

        <Button variant="primary" size="md" onClick={handleOpenShare}>
          + Share Experience
        </Button>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, role, or feedback keyword..."
              className={inputClass}
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} padding="lg" className="animate-pulse space-y-3 h-60">
              <div className="h-4 bg-surface-alt rounded w-1/2" />
              <div className="h-3 bg-surface-alt rounded w-1/3" />
              <div className="h-16 bg-surface-alt rounded w-full mt-4" />
            </Card>
          ))}
        </div>
      ) : experiences.length === 0 ? (
        <Card padding="lg" className="text-center border-dashed py-12">
          <p className="font-ui text-sm font-bold text-text">No experiences found</p>
          <p className="font-ui text-xs text-text-muted mt-1">
            Be the first to share an interview or workplace review for this filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {experiences.map((item) => {
            const reviewerName = item.rookieId?.name || 'Anonymous Rookie';
            const reviewerLocation = item.rookieId?.location || 'Early-career candidate';
            const sentiment = getSentiment(item.rating);

            return (
              <Card
                key={item._id}
                padding="lg"
                className="flex flex-col justify-between hover:border-border-strong transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={reviewerName} size="md" className="rounded-full" />
                      <div className="min-w-0">
                        <h3 className="font-ui text-sm font-bold text-text truncate">
                          {reviewerName}
                        </h3>
                        <p className="font-ui text-xs text-text-muted truncate">
                          {reviewerLocation}
                        </p>
                      </div>
                    </div>
                    <Badge variant={sentiment.variant} size="xs" dot>
                      {sentiment.label}
                    </Badge>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/70">
                    <h4 className="font-ui text-sm font-bold text-text truncate">
                      {item.roleTitle}
                    </h4>
                    <p className="font-ui text-xs text-text-secondary mt-0.5 truncate">
                      {item.companyName} &middot;{' '}
                      <span className="capitalize">{item.employmentStatus}</span>
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <StarRating rating={item.rating} />
                    <span className="font-mono text-[11px] text-text-muted">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="mt-3 font-ui text-xs sm:text-sm text-text-secondary line-clamp-3 leading-relaxed">
                    {item.experience}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    {item.recruiterReply ? 'Recruiter replied' : 'Verified entry'}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedItem(item);
                      setReplyText('');
                    }}
                  >
                    Read Feedback
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null);
          }}
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col rounded-[var(--radius-lg)] border border-border bg-surface shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary block">
                  Candidate Experience
                </span>
                <h2 className="font-display text-2xl text-text mt-0.5">
                  {selectedItem.roleTitle}
                </h2>
                <p className="font-ui text-xs text-text-secondary mt-0.5">
                  {selectedItem.companyName} &middot;{' '}
                  <span className="capitalize">{selectedItem.employmentStatus}</span> &middot;{' '}
                  {new Date(selectedItem.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close"
                className="p-1.5 rounded-[var(--radius-sm)] text-text-muted hover:text-text hover:bg-surface-alt"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="flex items-center justify-between p-4 rounded-[var(--radius-md)] bg-surface-alt border border-border">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Overall Rating
                  </span>
                  <div className="mt-1 flex items-center gap-2.5">
                    <StarRating rating={selectedItem.rating} />
                    <span className="font-number text-sm font-bold text-text">
                      {selectedItem.rating ? `${selectedItem.rating}/5` : 'Not rated'}
                    </span>
                  </div>
                </div>
                <Badge variant={getSentiment(selectedItem.rating).variant} size="md" dot>
                  {getSentiment(selectedItem.rating).label}
                </Badge>
              </div>

              <div>
                <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                  Experience Details
                </h3>
                <p className="font-ui text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                  {selectedItem.experience}
                </p>
              </div>

              {selectedItem.improvements && (
                <div>
                  <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                    Areas for Improvement
                  </h3>
                  <p className="font-ui text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                    {selectedItem.improvements}
                  </p>
                </div>
              )}

              {selectedItem.recruiterReply && (
                <div className="rounded-[var(--radius-md)] border border-primary/25 bg-rose-soft/40 p-4">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary block mb-1">
                    Official Recruiter Response
                  </span>
                  <p className="font-ui text-xs sm:text-sm text-text leading-relaxed">
                    {selectedItem.recruiterReply}
                  </p>
                </div>
              )}

              {user?.type === 'recruiter' && !selectedItem.recruiterReply && (
                <form onSubmit={handleRecruiterReply} className="pt-3 border-t border-border space-y-3">
                  <label className="block font-ui text-xs font-bold text-text">
                    Post an Official Recruiter Reply
                  </label>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    placeholder="Respond constructively to this candidate feedback..."
                    className={inputClass}
                  />
                  <Button type="submit" variant="primary" size="sm" disabled={replying || !replyText.trim()}>
                    {replying ? 'Posting...' : 'Post Reply'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Share Experience Modal */}
      {isShareOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsShareOpen(false);
          }}
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-lg rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary block">
                  Community Feedback
                </span>
                <h2 className="font-display text-2xl text-text mt-0.5">Share Your Experience</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsShareOpen(false)}
                aria-label="Close"
                className="p-1.5 rounded-[var(--radius-sm)] text-text-muted hover:text-text hover:bg-surface-alt"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateExperience} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-ui text-xs font-bold text-text mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    value={formState.companyName}
                    onChange={(e) => setFormState((s) => ({ ...s, companyName: e.target.value }))}
                    placeholder="e.g. TechCorp"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="block font-ui text-xs font-bold text-text mb-1">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    value={formState.roleTitle}
                    onChange={(e) => setFormState((s) => ({ ...s, roleTitle: e.target.value }))}
                    placeholder="e.g. BDE, Frontend Developer"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-ui text-xs font-bold text-text mb-1">
                    Stage / Outcome
                  </label>
                  <select
                    value={formState.employmentStatus}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, employmentStatus: e.target.value }))
                    }
                    className={inputClass}
                  >
                    <option value="applied">Applied</option>
                    <option value="interviewed">Interviewed</option>
                    <option value="offered">Offered</option>
                    <option value="working">Currently Working</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block font-ui text-xs font-bold text-text mb-1">
                    Rating (1–5)
                  </label>
                  <select
                    value={formState.rating}
                    onChange={(e) => setFormState((s) => ({ ...s, rating: e.target.value }))}
                    className={inputClass}
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Neutral</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Red Flag / Bad</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-ui text-xs font-bold text-text mb-1">
                  Your Experience *
                </label>
                <textarea
                  value={formState.experience}
                  onChange={(e) => setFormState((s) => ({ ...s, experience: e.target.value }))}
                  rows={3}
                  placeholder="Describe the interview process, communication, stipend/salary clarity..."
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block font-ui text-xs font-bold text-text mb-1">
                  What Could Be Improved (Optional)
                </label>
                <textarea
                  value={formState.improvements}
                  onChange={(e) => setFormState((s) => ({ ...s, improvements: e.target.value }))}
                  rows={2}
                  placeholder="Suggestions for the hiring team..."
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => setIsShareOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                  {submitting ? 'Publishing...' : 'Publish Experience'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExperiencesPage;
