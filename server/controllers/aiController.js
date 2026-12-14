const jwt = require('jsonwebtoken');
const Job = require('../models/Job');
const User = require('../models/User');
const { generateWithGemini } = require('../services/llmService');

const stripHtml = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

// Feature 1: AI Cover Letter / Pitch Drafter
exports.draftPitch = async (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) {
      return res.status(400).json({ success: false, error: 'jobId is required.' });
    }

    const job = await Job.findById(jobId).populate('recruiterId', 'company name');
    if (!job) {
      return res.status(404).json({ success: false, error: 'Job not found.' });
    }

    const user = await User.findById(req.user._id).select(
      'name bio skills experience education location'
    );
    if (!user) {
      return res.status(404).json({ success: false, error: 'User profile not found.' });
    }

    const companyName = job.recruiterId?.company || job.company || 'the company';
    const jobDesc = stripHtml(job.description).slice(0, 1200);
    const requirements = Array.isArray(job.requirements) ? job.requirements.join(', ') : '';

    const systemInstruction =
      'You write concise, natural, human-sounding cover letters for entry-level job seekers. Never invent fake experience or metrics not present in the candidate profile. Keep it 110 to 150 words, plain text, no placeholders like [Your Name] if the name is given.';

    const prompt = `
Write a short application pitch for this candidate applying to this role:

Candidate:
- Name: ${user.name || 'Candidate'}
- Experience Level: ${user.experience || 'Entry Level'}
- Skills: ${(user.skills || []).join(', ') || 'Not specified'}
- Education: ${(user.education || []).join('; ') || 'Not specified'}
- Bio: ${user.bio || 'Not provided'}

Job:
- Title: ${job.title}
- Company: ${companyName}
- Type: ${job.type}
- Location: ${job.location || 'Remote'}
- Required Skills: ${requirements || 'Not specified'}
- Description: ${jobDesc}
`.trim();

    const draft = await generateWithGemini({
      systemInstruction,
      prompt,
      temperature: 0.55,
      maxOutputTokens: 320,
    });

    return res.json({ success: true, draft });
  } catch (error) {
    const status = error.code === 'MISSING_GEMINI_KEY' ? 503 : 500;
    return res.status(status).json({
      success: false,
      code: error.code || 'AI_ERROR',
      error: error.message || 'Failed to draft pitch.',
    });
  }
};

// Feature 2: AI Career Assistant ("Madho")
exports.chatAssistant = async (req, res) => {
  try {
    const message = String(req.body.message || '').trim();
    const history = Array.isArray(req.body.history) ? req.body.history.slice(-6) : [];

    if (!message) {
      return res.status(400).json({ success: false, error: 'Message is required.' });
    }

    // Optional personalization if caller sent a valid Bearer token
    let currentUser = null;
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        currentUser = await User.findById(decoded.id).select('name type skills experience company');
      } catch (_) {}
    }

    const recentJobs = await Job.find({ status: 'open' })
      .sort({ postedDate: -1 })
      .limit(8)
      .select('title company location type salary requirements');

    const jobContext = recentJobs
      .map(
        (j) =>
          `- ${j.title} at ${j.company} (${j.location || 'Remote'}, ${j.type}${
            j.salary ? `, ${j.salary}` : ''
          }) | Skills: ${(j.requirements || []).join(', ')}`
      )
      .join('\n');

    const userContext = currentUser
      ? `Signed-in user: ${currentUser.name} (${currentUser.type}), skills: ${
          (currentUser.skills || []).join(', ') || 'none listed'
        }, experience: ${currentUser.experience || 'Entry Level'}.`
      : 'Visitor is not signed in yet (can browse /jobs and /experiences, and will be redirected to /login when clicking Apply).';

    const historyText = history
      .map((m) => `${m.sender === 'user' ? 'User' : 'Madho'}: ${m.text}`)
      .join('\n');

    const systemInstruction =
      'You are Madho, the helpful career assistant inside RookieRise (an early-career & entry-level job platform). Answer concisely in 2-4 plain sentences (no markdown headers or bloated lists). Reference real open jobs from the provided list when relevant, and guide users to /jobs, /experiences, /dashboard, /recruiter-dashboard, or /profile.';

    const prompt = `
${userContext}

Currently open jobs on RookieRise:
${jobContext || 'No open jobs found.'}

Recent conversation:
${historyText || '(start of conversation)'}

User question: ${message}
`.trim();

    const reply = await generateWithGemini({
      systemInstruction,
      prompt,
      temperature: 0.6,
      maxOutputTokens: 280,
    });

    return res.json({ success: true, reply, mode: 'gemini' });
  } catch (error) {
    if (error.code === 'MISSING_GEMINI_KEY') {
      return res.status(200).json({
        success: false,
        fallback: true,
        code: 'MISSING_GEMINI_KEY',
        error: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      code: error.code || 'AI_ERROR',
      error: error.message || 'Assistant unavailable.',
    });
  }
};
