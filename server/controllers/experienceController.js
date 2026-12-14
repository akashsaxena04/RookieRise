const Experience = require('../models/Experience');

exports.getExperiences = async (req, res) => {
  try {
    const { status, search, company } = req.query;
    const query = {};

    if (status) query.employmentStatus = status;
    if (company) query.companyName = { $regex: company, $options: 'i' };
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { roleTitle: { $regex: search, $options: 'i' } },
        { experience: { $regex: search, $options: 'i' } },
      ];
    }

    const experiences = await Experience.find(query)
      .populate('rookieId', 'name location education')
      .populate('jobId', 'title company type')
      .sort({ createdAt: -1 });

    res.json({ success: true, experiences });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createExperience = async (req, res) => {
  try {
    const { companyName, roleTitle, employmentStatus, rating, experience, improvements, jobId } = req.body;

    if (!companyName || !roleTitle || !employmentStatus || !experience) {
      return res.status(400).json({
        success: false,
        error: 'Company name, role title, status, and experience are required.',
      });
    }

    const created = await Experience.create({
      rookieId: req.user._id,
      jobId: jobId || null,
      companyName: companyName.trim(),
      roleTitle: roleTitle.trim(),
      employmentStatus,
      rating: rating ? Number(rating) : null,
      experience: experience.trim(),
      improvements: improvements ? improvements.trim() : '',
    });

    const populated = await Experience.findById(created._id)
      .populate('rookieId', 'name location education')
      .populate('jobId', 'title company type');

    res.status(201).json({ success: true, experience: populated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.replyToExperience = async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({
        success: false,
        error: 'Only recruiters can post an official reply.',
      });
    }

    const { recruiterReply } = req.body;
    if (!recruiterReply || !recruiterReply.trim()) {
      return res.status(400).json({ success: false, error: 'Reply text is required.' });
    }

    const exp = await Experience.findByIdAndUpdate(
      req.params.id,
      { recruiterReply: recruiterReply.trim() },
      { new: true }
    )
      .populate('rookieId', 'name location education')
      .populate('jobId', 'title company type');

    if (!exp) {
      return res.status(404).json({ success: false, error: 'Experience not found.' });
    }

    res.json({ success: true, experience: exp });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
