import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobs } from '../contexts/JobsContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const fieldInputClass =
  'w-full px-3.5 py-2.5 bg-background border border-border rounded-[var(--radius-md)] focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all outline-none text-sm text-text placeholder:text-text-muted';

function PostJobPage() {
  const { createJob, loading } = useJobs();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    company: user?.company || '',
    location: '',
    type: 'Full-time',
    salary: '',
    description: '',
    requirements: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDescriptionChange = (value) => {
    setFormData({ ...formData, description: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.company || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    const jobData = {
      ...formData,
      requirements: formData.requirements
        .split(',')
        .map((r) => r.trim())
        .filter((r) => r),
    };

    const result = await createJob(jobData);
    if (result.success !== false) {
      toast.success('Job posted successfully!');
      navigate('/recruiter-dashboard');
    } else {
      toast.error(result.error || 'Failed to post job');
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8 pb-20">
      <div className="mb-6 pb-5 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <span className="inline-block w-2 h-2 rounded-full bg-primary" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Recruiter Workspace
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-text tracking-tight">
          Post a New Opportunity
        </h1>
        <p className="font-ui text-sm text-text-secondary mt-1">
          Publish a structured role with skill keywords for transparent rookie matching.
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block font-ui text-xs font-bold text-text mb-1.5">
                Job Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className={fieldInputClass}
                placeholder="e.g. Junior Frontend Developer"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold text-text mb-1.5">
                Company Name *
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                className={fieldInputClass}
                placeholder="Your Company Ltd."
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold text-text mb-1.5">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className={fieldInputClass}
                placeholder="e.g. Remote, New York, NY"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold text-text mb-1.5">
                Salary Range
              </label>
              <input
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className={fieldInputClass}
                placeholder="e.g. $60k - $80k"
              />
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-bold text-text mb-1.5">
              Job Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className={fieldInputClass}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div>
            <label className="block font-ui text-xs font-bold text-text mb-1.5">
              Matchmaking Requirements (Comma Separated)
            </label>
            <input
              type="text"
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              className={fieldInputClass}
              placeholder="e.g. React, Node.js, JavaScript"
            />
            <p className="font-ui text-xs text-text-muted mt-1.5">
              Used to calculate transparent skill overlap against rookie profiles.
            </p>
          </div>

          <div>
            <label className="block font-ui text-xs font-bold text-text mb-1.5">
              Job Description *
            </label>
            <div className="rounded-[var(--radius-md)] border border-border overflow-hidden bg-surface">
              <ReactQuill
                theme="snow"
                value={formData.description}
                onChange={handleDescriptionChange}
                className="min-h-[200px]"
              />
            </div>
          </div>

          <div className="pt-5 border-t border-border flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/recruiter-dashboard')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Posting...' : 'Publish Listing'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default PostJobPage;
