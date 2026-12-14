import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import { usersAPI, parseAPI } from '../services/api';
import { toast } from 'react-toastify';
import ReactPlayer from 'react-player';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/LoadingSpinner';

const inputClass =
  'w-full px-3.5 py-2.5 bg-background border border-border rounded-[var(--radius-md)] focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none text-sm text-text placeholder:text-text-muted transition-colors';

function ProfilePage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { createConversation } = useChat();
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isAutofilling, setIsAutofilling] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const result = await usersAPI.getUserById(userId);
        if (result.success) {
          setProfileUser(result.user);
          setFormData(result.user);
        } else {
          toast.error(result.error || 'Failed to load profile');
        }
      } catch (err) {
        toast.error('An error occurred loading the profile.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (e, field) => {
    const { value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [field]: value.split(',').map((item) => item.trim()),
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAutofill = async () => {
    if (!file) {
      toast.error('Please select a resume PDF first.');
      return;
    }
    setIsAutofilling(true);

    try {
      const result = await parseAPI.parseResume(file);

      if (result.success) {
        const d = result.data;
        let fieldsExtracted = 0;

        setFormData((prev) => {
          const updated = { ...prev };
          if (d.bio) { updated.bio = d.bio; fieldsExtracted++; }
          if (d.skills?.length > 0) { updated.skills = d.skills; fieldsExtracted++; }
          if (d.education?.length > 0) { updated.education = d.education; fieldsExtracted++; }
          if (d.experience && d.experience !== 'Entry Level') { updated.experience = d.experience; fieldsExtracted++; }
          if (d.name) { updated.name = d.name; fieldsExtracted++; }
          if (d.phone) { updated.phone = d.phone; fieldsExtracted++; }
          if (d.location) { updated.location = d.location; fieldsExtracted++; }
          if (d.githubLink) { updated.githubLink = d.githubLink; fieldsExtracted++; }
          if (d.linkedinLink) { updated.linkedinLink = d.linkedinLink; fieldsExtracted++; }
          if (d.portfolio) { updated.portfolio = d.portfolio; fieldsExtracted++; }
          return updated;
        });

        toast.success(`Extracted ${fieldsExtracted} fields from your resume. Review the changes below.`);
      } else {
        toast.error(result.error || 'Failed to parse resume.');
      }
    } catch (err) {
      toast.error('An error occurred during autofill.');
      console.error(err);
    } finally {
      setIsAutofilling(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const updatedData = new FormData();

    Object.keys(formData).forEach((key) => {
      if (key === 'skills' || key === 'education' || key === 'perks') {
        updatedData.append(key, JSON.stringify(formData[key] || []));
      } else if (formData[key] !== null && formData[key] !== undefined) {
        updatedData.append(key, formData[key]);
      }
    });

    if (file) {
      updatedData.append('file', file);
    }

    try {
      const result = await usersAPI.updateUser(updatedData);
      if (result.success) {
        setProfileUser(result.user);
        setFormData(result.user);
        setIsEditing(false);
        setFile(null);
        toast.success('Profile updated successfully!');
      } else {
        toast.error(result.error || 'Failed to update profile');
      }
    } catch (err) {
      toast.error('An error occurred submitting the profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleMessageUser = async () => {
    if (!currentUser) return;
    const res = await createConversation([currentUser._id, profileUser._id]);
    if (res.success !== false) {
      navigate('/chat');
    } else {
      toast.error(res.error || 'Failed to start conversation');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner message="Loading profile..." />
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Card padding="lg">
          <p className="font-ui text-sm font-bold text-danger">Profile not found</p>
        </Card>
      </div>
    );
  }

  const isOwnProfile = currentUser && userId === currentUser._id;
  const isRookie = profileUser.type === 'rookie';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 pb-20 space-y-6">
      {/* Profile Header Card */}
      <Card padding="lg">
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 min-w-0 flex-1">
            <Avatar
              name={profileUser.name}
              src={profileUser.profilePicture}
              size="2xl"
              className="rounded-[var(--radius-lg)]"
            />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="sm" dot>
                  {isRookie ? 'Rookie' : 'Recruiter'}
                </Badge>
                {profileUser.location && !isEditing && (
                  <span className="font-ui text-xs text-text-muted">{profileUser.location}</span>
                )}
              </div>

              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Your Name"
                  />
                  <input
                    type="text"
                    name="location"
                    value={formData.location || ''}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Location (City, Country)"
                  />
                  {!isRookie && (
                    <input
                      type="text"
                      name="company"
                      value={formData.company || ''}
                      onChange={handleChange}
                      className={`${inputClass} sm:col-span-2`}
                      placeholder="Company Name"
                    />
                  )}
                </div>
              ) : (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-text tracking-tight">
                    {profileUser.name}
                  </h1>
                  {!isRookie && profileUser.company && (
                    <p className="font-ui text-sm font-semibold text-primary">
                      {profileUser.company}
                    </p>
                  )}
                </>
              )}

              {isEditing && (
                <div className="pt-2">
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Update Profile Photo
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="text-xs text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-[var(--radius-sm)] file:border file:border-border file:text-xs file:font-semibold file:bg-surface-alt file:text-text hover:file:bg-rose-soft"
                  />
                </div>
              )}
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button
                variant={isEditing ? 'primary' : 'secondary'}
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                disabled={saving}
              >
                {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Edit Profile'}
              </Button>
              {isEditing && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData(profileUser);
                  }}
                  disabled={saving}
                >
                  Cancel
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {isEditing && isRookie && (
            <Card variant="highlight" padding="lg" className="bg-rose-soft/30">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="primary" size="xs">
                      Resume Parser
                    </Badge>
                    <span className="font-ui text-sm font-bold text-text">Smart Autofill</span>
                  </div>
                  <p className="font-ui text-xs text-text-secondary">
                    Upload a PDF resume to auto-extract Name, Bio, Skills, Education, Experience, and Links.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="text-xs text-text-secondary file:mr-3 file:py-2 file:px-3 file:rounded-[var(--radius-sm)] file:border file:border-border file:text-xs file:font-semibold file:bg-surface file:text-text w-full sm:w-auto"
                  />
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleAutofill}
                    disabled={isAutofilling || !file}
                  >
                    {isAutofilling ? 'Analyzing...' : 'Autofill Profile'}
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* About */}
          <Card padding="lg">
            <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
              {isRookie ? 'About Me' : 'About Company'}
            </h2>
            {isEditing ? (
              <textarea
                name={isRookie ? 'bio' : 'companyDescription'}
                value={isRookie ? formData.bio || '' : formData.companyDescription || ''}
                onChange={handleChange}
                rows={4}
                className={inputClass}
                placeholder="Write a short description..."
              />
            ) : (
              <p className="font-ui text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                {(isRookie ? profileUser.bio : profileUser.companyDescription) ||
                  'No description provided.'}
              </p>
            )}
          </Card>

          {isRookie ? (
            <>
              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Experience
                </h2>
                {isEditing ? (
                  <input
                    type="text"
                    name="experience"
                    value={formData.experience || ''}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. Fresh Graduate, 1 year"
                  />
                ) : (
                  <p className="font-ui text-sm font-semibold text-text">
                    {profileUser.experience || 'Not specified'}
                  </p>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Skills
                </h2>
                {isEditing ? (
                  <input
                    type="text"
                    value={(formData.skills || []).join(', ')}
                    onChange={(e) => handleArrayChange(e, 'skills')}
                    className={inputClass}
                    placeholder="Comma separated skills (e.g. React, Node.js)"
                  />
                ) : profileUser.skills && profileUser.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profileUser.skills.map((skill, idx) => (
                      <Badge key={idx} variant="primary" size="md">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="font-ui text-xs text-text-muted italic">No skills added yet</p>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Education
                </h2>
                {isEditing ? (
                  <input
                    type="text"
                    value={(formData.education || []).join(', ')}
                    onChange={(e) => handleArrayChange(e, 'education')}
                    className={inputClass}
                    placeholder="Comma separated (e.g. BSc Computer Science)"
                  />
                ) : profileUser.education && profileUser.education.length > 0 ? (
                  <ul className="list-disc list-inside font-ui text-sm text-text-secondary space-y-1.5">
                    {profileUser.education.map((edu, idx) => (
                      <li key={idx}>{edu}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-ui text-xs text-text-muted italic">No education added yet</p>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Links
                </h2>
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="url"
                      name="githubLink"
                      value={formData.githubLink || ''}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="GitHub URL"
                    />
                    <input
                      type="url"
                      name="linkedinLink"
                      value={formData.linkedinLink || ''}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="LinkedIn URL"
                    />
                    <input
                      type="url"
                      name="portfolio"
                      value={formData.portfolio || ''}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Portfolio Website"
                    />
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {profileUser.githubLink && (
                      <a
                        href={profileUser.githubLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-alt text-xs font-semibold text-primary hover:border-primary/40"
                      >
                        GitHub &#8599;
                      </a>
                    )}
                    {profileUser.linkedinLink && (
                      <a
                        href={profileUser.linkedinLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-alt text-xs font-semibold text-primary hover:border-primary/40"
                      >
                        LinkedIn &#8599;
                      </a>
                    )}
                    {profileUser.portfolio && (
                      <a
                        href={profileUser.portfolio}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-alt text-xs font-semibold text-primary hover:border-primary/40"
                      >
                        Portfolio &#8599;
                      </a>
                    )}
                    {!profileUser.githubLink && !profileUser.linkedinLink && !profileUser.portfolio && (
                      <p className="font-ui text-xs text-text-muted italic">No links provided.</p>
                    )}
                  </div>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Elevator Pitch (Video)
                </h2>
                {isEditing ? (
                  <input
                    type="url"
                    name="videoPitch"
                    value={formData.videoPitch || ''}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="YouTube, Vimeo, or Loom URL"
                  />
                ) : profileUser.videoPitch ? (
                  <div className="rounded-[var(--radius-md)] overflow-hidden border border-border bg-black aspect-video w-full relative">
                    <ReactPlayer
                      url={profileUser.videoPitch}
                      width="100%"
                      height="100%"
                      controls={true}
                      className="absolute top-0 left-0"
                    />
                  </div>
                ) : (
                  <p className="font-ui text-xs text-text-muted italic">No video pitch added.</p>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Resume
                </h2>
                {isEditing ? (
                  <div className="rounded-[var(--radius-md)] border border-dashed border-border bg-surface-alt/50 p-4">
                    <label className="block font-ui text-xs font-semibold text-text mb-2">
                      Upload Resume (PDF, DOC, DOCX)
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="text-xs text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-[var(--radius-sm)] file:border file:border-border file:text-xs file:font-semibold file:bg-surface file:text-text w-full"
                    />
                  </div>
                ) : profileUser.resume ? (
                  <a
                    href={profileUser.resume}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-md)] bg-rose-soft text-primary text-xs font-bold hover:opacity-90 transition-opacity"
                  >
                    View Uploaded Resume &#8599;
                  </a>
                ) : (
                  <p className="font-ui text-xs text-text-muted italic">No resume uploaded.</p>
                )}
              </Card>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card padding="lg">
                  <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-2">
                    Industry
                  </h2>
                  {isEditing ? (
                    <input
                      type="text"
                      name="industry"
                      value={formData.industry || ''}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="e.g. Technology, Finance"
                    />
                  ) : (
                    <p className="font-ui text-sm font-semibold text-text">
                      {profileUser.industry || 'Not specified'}
                    </p>
                  )}
                </Card>

                <Card padding="lg">
                  <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-2">
                    Company Size
                  </h2>
                  {isEditing ? (
                    <input
                      type="text"
                      name="companySize"
                      value={formData.companySize || ''}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="e.g. 1-10, 50-200"
                    />
                  ) : (
                    <p className="font-ui text-sm font-semibold text-text">
                      {profileUser.companySize || 'Not specified'}
                    </p>
                  )}
                </Card>
              </div>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Company Culture
                </h2>
                {isEditing ? (
                  <textarea
                    name="companyCulture"
                    value={formData.companyCulture || ''}
                    onChange={handleChange}
                    rows={3}
                    className={inputClass}
                    placeholder="What's it like working here?"
                  />
                ) : (
                  <p className="font-ui text-sm text-text-secondary leading-relaxed">
                    {profileUser.companyCulture || 'Not specified'}
                  </p>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Perks &amp; Benefits
                </h2>
                {isEditing ? (
                  <input
                    type="text"
                    value={(formData.perks || []).join(', ')}
                    onChange={(e) => handleArrayChange(e, 'perks')}
                    className={inputClass}
                    placeholder="Comma separated (e.g. Healthcare, Remote Work)"
                  />
                ) : profileUser.perks && profileUser.perks.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profileUser.perks.map((perk, idx) => (
                      <Badge key={idx} variant="primary" size="md">
                        {perk}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="font-ui text-xs text-text-muted italic">Not specified</p>
                )}
              </Card>

              <Card padding="lg">
                <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                  Website
                </h2>
                {isEditing ? (
                  <input
                    type="url"
                    name="website"
                    value={formData.website || ''}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="https://..."
                  />
                ) : profileUser.website ? (
                  <a
                    href={profileUser.website}
                    target="_blank"
                    rel="noreferrer"
                    className="font-ui text-sm font-semibold text-primary hover:underline"
                  >
                    {profileUser.website} &#8599;
                  </a>
                ) : (
                  <p className="font-ui text-xs text-text-muted italic">Not specified</p>
                )}
              </Card>
            </>
          )}
        </div>

        {/* Contact Sidebar */}
        <aside className="lg:col-span-4">
          <Card padding="lg" className="lg:sticky lg:top-20 space-y-5">
            <div>
              <h2 className="font-ui text-[11px] font-bold uppercase tracking-wider text-text-muted mb-3">
                Contact Information
              </h2>
              <div className="space-y-2.5 text-sm">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    Email
                  </span>
                  <span className="font-ui font-medium text-text break-all">
                    {profileUser.email}
                  </span>
                </div>
                {isRookie && profileUser.phone && !isEditing && (
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                      Phone
                    </span>
                    <span className="font-ui font-medium text-text">{profileUser.phone}</span>
                  </div>
                )}
              </div>

              {isEditing && isRookie && (
                <div className="mt-3">
                  <label className="block font-ui text-xs font-bold text-text mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Phone Number"
                  />
                </div>
              )}
            </div>

            {!isOwnProfile && currentUser && (
              <Button variant="primary" fullWidth onClick={handleMessageUser}>
                Send Message
              </Button>
            )}

            <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-text-muted">
              <span>Member since</span>
              <span className="font-mono">
                {profileUser.createdAt
                  ? new Date(profileUser.createdAt).toLocaleDateString()
                  : 'Active'}
              </span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default ProfilePage;
