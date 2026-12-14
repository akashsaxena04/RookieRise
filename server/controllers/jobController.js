const Job = require('../models/Job');
const AIService = require('../services/aiService');
const { assessJobRisk } = require('../services/riskService');

function sanitizeRecruiter(recruiterDoc) {
    if (!recruiterDoc) return recruiterDoc;
    const obj = typeof recruiterDoc.toObject === 'function' ? recruiterDoc.toObject() : { ...recruiterDoc };
    delete obj.email;
    return obj;
}

function attachRiskAndSanitize(jobDoc) {
    const obj = typeof jobDoc.toObject === 'function' ? jobDoc.toObject() : { ...jobDoc };
    const recruiter = obj.recruiterId || {};
    if (!obj.riskAssessment || !Array.isArray(obj.riskAssessment.checks) || obj.riskAssessment.checks.length === 0) {
        obj.riskAssessment = assessJobRisk(obj, recruiter);
    }
    if (obj.recruiterId && typeof obj.recruiterId === 'object') {
        obj.recruiterId = sanitizeRecruiter(obj.recruiterId);
    }
    return obj;
}

exports.getJobs = async (req, res) => {
    try {
        const { search, location, type, experience, salary, skills, sort, verification, page = 1, limit = 10 } = req.query;
        let query = { status: 'open' };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { company: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { requirements: { $regex: search, $options: 'i' } }
            ];
        }
        if (location) query.location = { $regex: location, $options: 'i' };
        if (type) query.type = type;
        if (experience) {
            if (experience === 'Entry Level') {
                query.experience = { $in: ['Entry Level', 'Entry-level', 'Fresh Graduate', '0-1 years'] };
            } else {
                query.experience = { $regex: experience, $options: 'i' };
            }
        }
        
        // Basic skills matching (if job requirements contain any of the selected skills)
        if (skills) {
            const skillsArray = skills.split(',').map(s => s.trim());
            query.requirements = { $in: skillsArray.map(s => new RegExp(s, 'i')) };
        }

        // Extremely basic salary text match (for MVP)
        if (salary) query.salary = { $regex: salary, $options: 'i' };

        // Sorting
        let sortOption = { postedDate: -1 }; // default latest
        if (sort === 'oldest') sortOption = { postedDate: 1 };

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const jobs = await Job.find(query)
            .populate('recruiterId', 'name email company companyDescription companyCulture perks companySize website')
            .sort(sortOption);

        let processedJobs = jobs.map(attachRiskAndSanitize);

        if (verification === 'low') {
            processedJobs = processedJobs.filter(j => j.riskAssessment?.severity === 'low');
        } else if (verification === 'flagged') {
            processedJobs = processedJobs.filter(j => j.riskAssessment?.severity !== 'low');
        }

        const total = processedJobs.length;
        const pagedJobs = processedJobs.slice(skip, skip + parseInt(limit));

        let finalJobs = pagedJobs;
        if (req.query.userId && req.query.userId !== 'undefined') {
            const User = require('../models/User');
            const user = await User.findById(req.query.userId);
            if (user && user.type === 'rookie') {
                if (user.embedding && user.embedding.length > 0) {
                    finalJobs = pagedJobs.map(job => {
                        let matchPercentage = 0;
                        if (job.embedding && job.embedding.length > 0) {
                            const similarity = AIService.cosineSimilarity(user.embedding, job.embedding);
                            matchPercentage = Math.round(similarity * 100);
                        }
                        return { ...job, matchPercentage };
                    });
                } else if (user.skills && user.skills.length > 0) {
                    const userSkills = user.skills.map(s => s.toLowerCase());
                    finalJobs = pagedJobs.map(job => {
                        let matchCount = 0;
                        if (job.requirements && job.requirements.length > 0) {
                            job.requirements.forEach(reqSkill => {
                                if (userSkills.includes(reqSkill.toLowerCase())) matchCount++;
                            });
                            const matchPercentage = Math.round((matchCount / job.requirements.length) * 100);
                            return { ...job, matchPercentage };
                        }
                        return { ...job, matchPercentage: 0 };
                    });
                } else {
                    finalJobs = pagedJobs.map(job => ({ ...job, matchPercentage: 0 }));
                }
            }
        }

        res.json({ 
            success: true, 
            jobs: finalJobs, 
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate('recruiterId', 'name email company companyDescription companyCulture perks companySize website');
        if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
        
        let processedJob = attachRiskAndSanitize(job);
        if (req.query.userId && req.query.userId !== 'undefined') {
            const User = require('../models/User');
            const user = await User.findById(req.query.userId);
            if (user && user.type === 'rookie') {
                if (user.embedding && user.embedding.length > 0 && processedJob.embedding && processedJob.embedding.length > 0) {
                    const similarity = AIService.cosineSimilarity(user.embedding, processedJob.embedding);
                    processedJob.matchPercentage = Math.round(similarity * 100);
                } else if (user.skills && user.skills.length > 0) {
                    const userSkills = user.skills.map(s => s.toLowerCase());
                    let matchCount = 0;
                    if (processedJob.requirements && processedJob.requirements.length > 0) {
                        processedJob.requirements.forEach(reqSkill => {
                            if (userSkills.includes(reqSkill.toLowerCase())) matchCount++;
                        });
                        processedJob.matchPercentage = Math.round((matchCount / processedJob.requirements.length) * 100);
                    } else {
                        processedJob.matchPercentage = 0;
                    }
                } else {
                    processedJob.matchPercentage = 0;
                }
            }
        }

        res.json({ success: true, job: processedJob });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createJob = async (req, res) => {
    try {
        const jobText = `
            Title: ${req.body.title || ''}
            Description: ${req.body.description || ''}
            Requirements: ${(req.body.requirements || []).join(', ')}
        `.trim();
        const embedding = await AIService.generateEmbedding(jobText);
        const riskAssessment = assessJobRisk(req.body, req.user);

        const job = await Job.create({
            ...req.body,
            recruiterId: req.user._id,
            embedding,
            riskAssessment
        });
        res.status(201).json({ success: true, job });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

        // Only the recruiter who created it can update it
        if (job.recruiterId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        const jobText = `
            Title: ${req.body.title || job.title}
            Description: ${req.body.description || job.description}
            Requirements: ${(req.body.requirements || job.requirements || []).join(', ')}
        `.trim();
        const embedding = await AIService.generateEmbedding(jobText);
        const merged = { ...job.toObject(), ...req.body };
        const riskAssessment = assessJobRisk(merged, req.user);

        const updatedJob = await Job.findByIdAndUpdate(
            req.params.id,
            { ...req.body, embedding, riskAssessment },
            { new: true }
        );
        res.json({ success: true, job: updatedJob });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

        if (job.recruiterId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        await Job.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Job removed' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.saveJob = async (req, res) => {
    try {
        const user = await require('../models/User').findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        if (!user.savedJobs.includes(req.params.id)) {
            user.savedJobs.push(req.params.id);
            await user.save();
        }
        res.json({ success: true, message: 'Job saved successfully', savedJobs: user.savedJobs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.unsaveJob = async (req, res) => {
    try {
        const user = await require('../models/User').findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        user.savedJobs = user.savedJobs.filter(id => id.toString() !== req.params.id.toString());
        await user.save();
        
        res.json({ success: true, message: 'Job unsaved successfully', savedJobs: user.savedJobs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
