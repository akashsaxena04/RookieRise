const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdf = require('pdf-parse');

// Use memory storage for parsing so we don't clutter Cloudinary with temp files
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const COMMON_SKILLS = [
    'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Go', 'Rust',
    'HTML', 'CSS', 'Tailwind', 'Sass', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'AWS', 'Azure', 'GCP', 'Docker', 
    'Kubernetes', 'Git', 'Linux', 'Figma', 'UI/UX', 'SEO', 'Marketing', 'Sales', 'Agile', 'Scrum', 'TypeScript',
    'Express', 'Next.js', 'Vue.js', 'Angular', 'GraphQL', 'REST API', 'Machine Learning', 'Data Science', 'SQL'
];

router.post('/resume', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }

        // Parse PDF buffer
        const data = await pdf(req.file.buffer);
        const text = data.text;
        
        // --- Smart Parsing Logic ---

        // 1. Extract Bio (Heuristic: grab first substantial paragraph, usually the summary)
        let bio = '';
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        for (let i = 0; i < lines.length; i++) {
            // Find a line that looks like a paragraph (more than 10 words) early in the resume
            if (lines[i].split(' ').length > 10 && i < 20) {
                bio = lines[i];
                // Try to grab the next line if it continues the paragraph
                if (lines[i+1] && lines[i+1].split(' ').length > 10) {
                     bio += ' ' + lines[i+1];
                }
                break;
            }
        }
        if (!bio && text.length > 0) {
            // Fallback: just take first 300 chars
            bio = text.substring(0, 300).replace(/\n/g, ' ') + '...';
        }

        // 2. Extract Skills (Heuristic: keyword matching against known skills)
        const extractedSkills = new Set();
        const lowerText = text.toLowerCase();
        
        COMMON_SKILLS.forEach(skill => {
            // Use regex to find whole word matches
            const regex = new RegExp(`\\b${skill.toLowerCase().replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'g');
            if (regex.test(lowerText)) {
                extractedSkills.add(skill);
            }
        });

        // 3. Extract Education (Basic pattern matching)
        let education = [];
        const eduPatterns = ['bachelor', 'master', 'phd', 'bsc', 'ba', 'b.s.', 'b.a.', 'university', 'college'];
        lines.forEach(line => {
            const lowerLine = line.toLowerCase();
            if (eduPatterns.some(pattern => lowerLine.includes(pattern)) && line.length < 100) {
                if (education.length < 2) { // Limit to top 2 to avoid junk
                    education.push(line);
                }
            }
        });

        // 4. Extract Experience (Basic pattern matching for years)
        let experience = '';
        const expMatch = lowerText.match(/(\d+)\+?\s+years?\s+of\s+experience/);
        if (expMatch) {
            experience = `${expMatch[1]}+ years`;
        } else if (lowerText.includes('senior')) {
            experience = 'Senior Level';
        } else if (lowerText.includes('junior')) {
            experience = 'Junior Level';
        }

        res.json({
            success: true,
            data: {
                bio: bio,
                skills: Array.from(extractedSkills).slice(0, 10), // Limit to top 10 matched
                education: education,
                experience: experience || 'Entry Level'
            }
        });

    } catch (error) {
        console.error('Error parsing resume:', error);
        res.status(500).json({ success: false, error: 'Failed to parse resume. Make sure it is a valid PDF.' });
    }
});

module.exports = router;
