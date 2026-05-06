import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Camera, MapPin, Building, Briefcase, Mail, Phone, Calendar, ArrowUpRight } from 'lucide-react';
import ReactPlayer from 'react-player';

function ProfilePage() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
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
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (e, field) => {
      const { value } = e.target;
      // Simple comma separated split for skills/education
      setFormData(prev => ({
          ...prev,
          [field]: value.split(',').map(item => item.trim())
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
    const formDataObj = new FormData();
    formDataObj.append('file', file);
    
    try {
      // Direct call to our backend parsing route
      const response = await fetch('http://localhost:5000/api/parse/resume', {
        method: 'POST',
        body: formDataObj,
      });
      const result = await response.json();
      
      if (result.success) {
        setFormData(prev => ({
          ...prev,
          bio: result.data.bio || prev.bio,
          skills: result.data.skills.length > 0 ? result.data.skills : prev.skills,
          education: result.data.education.length > 0 ? result.data.education : prev.education,
          experience: result.data.experience !== 'Entry Level' ? result.data.experience : prev.experience
        }));
        toast.success('Profile autofilled successfully! Review the changes below.');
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
    
    // Append text fields
    Object.keys(formData).forEach(key => {
        if (key === 'skills' || key === 'education') {
            updatedData.append(key, JSON.stringify(formData[key] || []));
        } else if (formData[key] !== null && formData[key] !== undefined) {
             updatedData.append(key, formData[key]);
        }
    });

    // Append file if exists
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
    } catch(err) {
        toast.error('An error occurred submitting the profile.');
    } finally {
        setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-page loading">Loading profile...</div>;
  }

  if (!profileUser) {
    return <div className="profile-page error">Profile not found</div>;
  }

  const isOwnProfile = currentUser && userId === currentUser._id;
  const isRookie = profileUser.type === 'rookie';

  return (
    <div className="max-w-7xl mx-auto pb-24 relative z-10 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Header */}
        <div className="col-span-1 lg:col-span-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-12 shadow-2xl shadow-slate-200/50 dark:shadow-black/20 border border-white dark:border-slate-700 flex flex-col md:flex-row gap-8 items-center md:items-start relative overflow-hidden transition-colors duration-300">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex-shrink-0 relative group">
            <div className="w-40 h-40 bg-white dark:bg-slate-800 rounded-3xl shadow-lg border-4 border-white dark:border-slate-700 overflow-hidden relative z-10 transition-colors">
                <img src={profileUser.profilePicture || 'https://via.placeholder.com/150'} alt={profileUser.name} className="w-full h-full object-cover" />
            </div>
            {isEditing && (
                 <div className="mt-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2 flex items-center gap-2"><Camera size={16}/> Upload New Photo</label>
                     <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 dark:file:bg-secondary/10 dark:file:text-secondary dark:hover:file:bg-secondary/20" />
                 </div>
            )}
          </div>
          <div className="flex-1 text-center md:text-left z-10">
            {isEditing ? (
                <input 
                   type="text" name="name" value={formData.name || ''} onChange={handleChange} 
                   className="w-full md:w-1/2 p-3 text-2xl font-black text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none mb-3 transition-colors"
                   placeholder="Your Name"
                />
            ) : (
                <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">{profileUser.name}</h1>
            )}

            {!isRookie && (
                isEditing ? (
                    <input type="text" name="company" value={formData.company || ''} onChange={handleChange} className="w-full md:w-1/2 p-3 font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none mb-3 transition-colors" placeholder="Company Name"/>
                ) : (
                    profileUser.company && <p className="text-xl font-bold text-primary dark:text-secondary mb-2 flex items-center justify-center md:justify-start gap-2"><Building size={20}/> {profileUser.company}</p>
                )
            )}
            
            <p className="inline-flex px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full font-bold text-sm mb-4 uppercase tracking-wider">{isRookie ? 'Rookie' : 'Recruiter'}</p>
            
            {isEditing ? (
                 <input type="text" name="location" value={formData.location || ''} onChange={handleChange} className="w-full md:w-1/2 p-3 text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none mb-4 transition-colors" placeholder="Location (City, Country)"/>
            ) : (
                 profileUser.location && <p className="text-slate-500 dark:text-slate-400 font-medium flex items-center justify-center md:justify-start gap-2 mb-6"><MapPin size={18}/> {profileUser.location}</p>
            )}

            {isOwnProfile && (
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <button
                  onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  className={`px-8 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95 ${isEditing ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20' : 'bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white shadow-slate-900/20 dark:shadow-black/20'}`}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : (isEditing ? 'Save Changes' : 'Edit Profile')}
                </button>
                {isEditing && (
                     <button onClick={() => setIsEditing(false)} className="px-8 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-colors" disabled={saving}>Cancel</button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="col-span-1 lg:col-span-2 space-y-8">
          {isEditing && isRookie && (
              <section className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800/80 dark:to-indigo-900/20 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-md border border-blue-100 dark:border-slate-700 transition-colors duration-300">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                     <div>
                         <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight flex items-center gap-2">✨ Smart Autofill</h2>
                         <p className="text-sm text-slate-600 dark:text-slate-300">Upload your PDF resume first to automatically extract your Bio, Skills, and Experience!</p>
                     </div>
                     <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                         <input type="file" accept=".pdf" onChange={handleFileChange} className="text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-white dark:file:bg-slate-700 file:text-primary dark:file:text-white hover:file:bg-slate-50 dark:hover:file:bg-slate-600 w-full sm:w-auto bg-white/50 dark:bg-slate-900/50 rounded-xl border border-blue-200 dark:border-slate-600" />
                         <button type="button" onClick={handleAutofill} disabled={isAutofilling || !file} className="px-6 py-2.5 bg-primary hover:bg-primary-dark disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md active:scale-95 whitespace-nowrap">
                             {isAutofilling ? 'Parsing...' : 'Autofill Profile'}
                         </button>
                     </div>
                 </div>
              </section>
          )}

          <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
             <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">{isRookie ? 'About Me' : 'About Company'}</h2>
             {isEditing ? (
               <textarea
                 name={isRookie ? "bio" : "companyDescription"}
                 value={isRookie ? (formData.bio || '') : (formData.companyDescription || '')}
                 onChange={handleChange}
                 rows="4"
                 className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none resize-none text-slate-900 dark:text-white transition-colors"
                 placeholder="Write a short description..."
               />
             ) : (
               <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{(isRookie ? profileUser.bio : profileUser.companyDescription) || 'No description provided.'}</p>
             )}
          </section>

          {isRookie && (
            <>
              <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Experience</h2>
                {isEditing ? (
                   <input
                     type="text"
                     name="experience"
                     value={formData.experience || ''}
                     onChange={handleChange}
                     className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors"
                     placeholder="e.g. 2 years, Fresh Graduate"
                   />
                ) : (
                  <p className="text-slate-600 dark:text-slate-300 font-medium">{profileUser.experience || 'Not specified'}</p>
                )}
              </section>

              <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Skills</h2>
                {isEditing ? (
                     <div>
                        <input
                            type="text"
                            value={(formData.skills || []).join(', ')}
                            onChange={(e) => handleArrayChange(e, 'skills')}
                            className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors"
                            placeholder="Comma separated skills (e.g. React, Node.js)"
                        />
                     </div>
                ) : (
                     <div className="flex flex-wrap gap-2">
                        {profileUser.skills && profileUser.skills.length > 0 ? (
                            profileUser.skills.map((skill, idx) => (
                              <span key={idx} className="px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-xl font-bold text-sm border border-blue-100 dark:border-blue-800/50">{skill}</span>
                            ))
                        ) : <p className="text-slate-500 dark:text-slate-400 italic">No skills added yet</p>}
                     </div>
                )}
              </section>

              <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Education</h2>
                  {isEditing ? (
                     <input
                         type="text"
                         value={(formData.education || []).join(', ')}
                         onChange={(e) => handleArrayChange(e, 'education')}
                         className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors"
                         placeholder="Comma separated (e.g. BSc Computer Science)"
                     />
                  ) : (
                      <div className="space-y-3">
                          {profileUser.education && profileUser.education.length > 0 ? (
                              <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 font-medium space-y-2">
                                  {profileUser.education.map((edu, idx) => <li key={idx}>{edu}</li>)}
                              </ul>
                          ) : <p className="text-slate-500 dark:text-slate-400 italic">No education added yet</p>}
                      </div>
                  )}
              </section>

              <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Links</h2>
                  {isEditing ? (
                      <div className="space-y-3">
                          <input type="url" name="githubLink" value={formData.githubLink || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="GitHub URL"/>
                          <input type="url" name="linkedinLink" value={formData.linkedinLink || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="LinkedIn URL"/>
                          <input type="url" name="portfolio" value={formData.portfolio || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="Portfolio Website"/>
                      </div>
                  ) : (
                      <div className="flex flex-col gap-3">
                          {profileUser.githubLink && <a href={profileUser.githubLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary dark:text-secondary hover:text-primary-dark dark:hover:text-white font-bold transition-colors w-fit"><ArrowUpRight size={18}/> GitHub</a>}
                          {profileUser.linkedinLink && <a href={profileUser.linkedinLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary dark:text-secondary hover:text-primary-dark dark:hover:text-white font-bold transition-colors w-fit"><ArrowUpRight size={18}/> LinkedIn</a>}
                          {profileUser.portfolio && <a href={profileUser.portfolio} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary dark:text-secondary hover:text-primary-dark dark:hover:text-white font-bold transition-colors w-fit"><ArrowUpRight size={18}/> Portfolio</a>}
                          {!profileUser.githubLink && !profileUser.linkedinLink && !profileUser.portfolio && <p className="text-slate-500 dark:text-slate-400 italic">No links provided.</p>}
                      </div>
                  )}
              </section>

              <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Elevator Pitch (Video)</h2>
                  {isEditing ? (
                      <input type="url" name="videoPitch" value={formData.videoPitch || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="YouTube, Vimeo, or Loom URL"/>
                  ) : (
                      profileUser.videoPitch ? (
                          <div className="rounded-[1.5rem] overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-black aspect-video w-full relative transition-colors">
                              <ReactPlayer 
                                url={profileUser.videoPitch} 
                                width="100%" 
                                height="100%" 
                                controls={true} 
                                className="absolute top-0 left-0"
                              />
                          </div>
                      ) : <p className="text-slate-500 dark:text-slate-400 italic">No video pitch added.</p>
                  )}
              </section>
              
              <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                 <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Resume</h2>
                 {isEditing ? (
                      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[1.5rem] border border-slate-200 dark:border-slate-700 border-dashed transition-colors">
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Upload Resume (PDF):</label>
                         <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 dark:file:bg-secondary/10 dark:file:text-secondary dark:hover:file:bg-secondary/20 w-full" />
                         <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">Note: This uses the main upload route, overwriting previous files.</p>
                      </div>
                 ) : (
                      profileUser.resume ? (
                           <a href={profileUser.resume} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold rounded-xl transition-colors">
                              <ArrowUpRight size={18} /> View Resume
                           </a>
                      ) : <p className="text-slate-500 dark:text-slate-400 italic">No resume uploaded.</p>
                 )}
              </section>
            </>
          )}

          {!isRookie && (
              <>
                <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Industry</h2>
                    {isEditing ? (
                        <input type="text" name="industry" value={formData.industry || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="e.g. Technology, Finance"/>
                    ) : <p className="text-slate-600 dark:text-slate-300 font-medium">{profileUser.industry || 'Not specified'}</p>}
                </section>
                <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Company Size</h2>
                    {isEditing ? (
                        <input type="text" name="companySize" value={formData.companySize || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="e.g. 1-10, 50-200"/>
                    ) : <p className="text-slate-600 dark:text-slate-300 font-medium">{profileUser.companySize || 'Not specified'}</p>}
                </section>
                <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Company Culture</h2>
                    {isEditing ? (
                        <textarea name="companyCulture" value={formData.companyCulture || ''} onChange={handleChange} rows="3" className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none resize-none text-slate-900 dark:text-white transition-colors" placeholder="What's it like working here?"/>
                    ) : <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profileUser.companyCulture || 'Not specified'}</p>}
                </section>
                <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Perks & Benefits</h2>
                    {isEditing ? (
                        <input
                             type="text"
                             value={(formData.perks || []).join(', ')}
                             onChange={(e) => handleArrayChange(e, 'perks')}
                             className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors"
                             placeholder="Comma separated (e.g. Healthcare, Remote Work)"
                        />
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {profileUser.perks && profileUser.perks.length > 0 ? (
                                profileUser.perks.map((perk, idx) => <span key={idx} className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-xl font-bold text-sm border border-indigo-100 dark:border-indigo-800/50">{perk}</span>)
                            ) : <p className="text-slate-500 dark:text-slate-400 italic">Not specified</p>}
                        </div>
                    )}
                </section>
                <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 transition-colors duration-300">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Website</h2>
                    {isEditing ? (
                        <input type="url" name="website" value={formData.website || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-slate-900 dark:text-white transition-colors" placeholder="https://..."/>
                    ) : (
                        profileUser.website ? <a href={profileUser.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary dark:text-secondary hover:text-primary-dark dark:hover:text-white font-bold transition-colors"><ArrowUpRight size={18}/> {profileUser.website}</a> : <p className="text-slate-500 dark:text-slate-400 italic">Not specified</p>
                    )}
                </section>
              </>
          )}
        </div>

        {/* Sidebar */}
        <aside className="col-span-1 space-y-6">
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/40 dark:shadow-black/20 border border-white dark:border-slate-700 sticky top-28 transition-colors duration-300">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Contact Information</h3>
            <div className="space-y-4 mb-6">
                <p className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium"><Mail size={18} className="text-primary dark:text-secondary"/> {profileUser.email}</p>
                {isRookie && profileUser.phone && <p className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium"><Phone size={18} className="text-indigo-500 dark:text-indigo-400"/> {profileUser.phone}</p>}
            </div>
            
            {isEditing && isRookie && (
                <input type="text" name="phone" value={formData.phone || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none mt-2 text-slate-900 dark:text-white transition-colors" placeholder="Phone Number" />
            )}

            {!isOwnProfile && currentUser && (
              <button className="w-full py-4 mt-4 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white rounded-xl font-bold transition-all shadow-md shadow-slate-900/20 dark:shadow-black/20 flex justify-center items-center gap-2 active:scale-95">
                💬 Send Message
              </button>
            )}
            
            <hr className="my-6 border-slate-200 dark:border-slate-700 border-dashed" />
            
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400 font-medium">
               <Calendar size={16} /> Member since {new Date(profileUser.createdAt).toLocaleDateString()}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ProfilePage;
