const Report = require('../models/Report');
const Job = require('../models/Job');

exports.createReport = async (req, res) => {
  try {
    const { jobId, category, description } = req.body;
    if (!jobId || !category || !description || !description.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Job ID, category, and description are required.',
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, error: 'Job listing not found.' });
    }

    const existing = await Report.findOne({
      reporterId: req.user._id,
      jobId,
      status: { $in: ['pending', 'under_review'] },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'You have already submitted an active report for this listing.',
      });
    }

    const report = await Report.create({
      reporterId: req.user._id,
      jobId,
      category,
      description: description.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted for trust & safety review.',
      report,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getReportsForJob = async (req, res) => {
  try {
    const count = await Report.countDocuments({ jobId: req.params.jobId });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
