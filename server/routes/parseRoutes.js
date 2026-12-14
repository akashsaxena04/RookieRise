const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdf = require('pdf-parse');

// Use memory storage for parsing so we don't clutter Cloudinary with temp files
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// ============================================================================
// COMPREHENSIVE SKILLS LIST — Covers major tech stacks, tools & soft skills
// ============================================================================
const COMMON_SKILLS = [
    // Programming Languages
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'C', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Go',
    'Rust', 'Scala', 'Perl', 'R', 'Dart', 'Lua', 'MATLAB', 'Objective-C', 'Shell', 'Bash',
    // Frontend
    'React', 'Next.js', 'Vue.js', 'Angular', 'Svelte', 'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'Sass',
    'jQuery', 'Redux', 'Webpack', 'Vite', 'Gatsby', 'Nuxt.js', 'Material UI', 'Chakra UI',
    // Backend
    'Node.js', 'Express', 'Django', 'Flask', 'Spring Boot', 'FastAPI', 'Ruby on Rails', 'Laravel', 'ASP.NET',
    'NestJS', 'Koa', 'Hapi', 'GraphQL', 'REST API', 'gRPC', 'WebSocket', 'Socket.io',
    // Databases
    'MongoDB', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Cassandra', 'DynamoDB', 'Firebase',
    'Supabase', 'Elasticsearch', 'Oracle', 'SQL Server', 'Prisma', 'Mongoose', 'Sequelize', 'SQL',
    // Cloud & DevOps
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'CI/CD', 'Terraform', 'Ansible',
    'Nginx', 'Apache', 'Heroku', 'Vercel', 'Netlify', 'DigitalOcean', 'Linux', 'Ubuntu',
    // AI/ML
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Keras', 'OpenCV',
    'NLP', 'Computer Vision', 'Data Science', 'Pandas', 'NumPy', 'Jupyter',
    // Mobile
    'React Native', 'Flutter', 'Android', 'iOS', 'Swift UI', 'Expo',
    // Tools
    'Git', 'GitHub', 'GitLab', 'Bitbucket', 'Jira', 'Figma', 'Postman', 'VS Code',
    'Slack', 'Notion', 'Trello', 'Confluence',
    // Testing
    'Jest', 'Mocha', 'Cypress', 'Selenium', 'Puppeteer', 'JUnit', 'PyTest',
    // Concepts
    'Agile', 'Scrum', 'Kanban', 'OOP', 'Data Structures', 'Algorithms', 'System Design',
    'Microservices', 'Serverless', 'API Design', 'UI/UX', 'SEO', 'OAuth', 'JWT',
    // Soft Skills
    'Leadership', 'Communication', 'Problem Solving', 'Teamwork', 'Project Management'
];

// ============================================================================
// SMART HEURISTIC PARSER — Multi-pattern extraction engine
// ============================================================================
function parseResume(text) {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const lowerText = text.toLowerCase();
    const fullText = text; // Preserve original casing for URL/email extraction

    // ---- 1. EXTRACT NAME ----
    // Heuristic: The very first non-empty, short line is usually the candidate's name
    let name = '';
    for (let i = 0; i < Math.min(5, lines.length); i++) {
        const line = lines[i];
        // A name line: 2-4 words, no special chars like @, no URLs, not a section header
        const wordCount = line.split(/\s+/).length;
        if (wordCount >= 2 && wordCount <= 5 &&
            !line.includes('@') && !line.includes('http') && !line.includes(':') &&
            !/^\d/.test(line) && line.length < 50) {
            name = line;
            break;
        }
    }

    // ---- 2. EXTRACT EMAIL ----
    let email = '';
    const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) {
        email = emailMatch[0];
    }

    // ---- 3. EXTRACT PHONE ----
    let phone = '';
    const phonePatterns = [
        /(?:\+91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}/,           // Indian: +91 98765 43210
        /(?:\+1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/, // US: (123) 456-7890
        /\+?\d{1,3}[\s.-]?\d{3,5}[\s.-]?\d{3,5}/              // Generic international
    ];
    for (const pattern of phonePatterns) {
        const match = fullText.match(pattern);
        if (match) {
            phone = match[0].trim();
            break;
        }
    }

    // ---- 4. EXTRACT LOCATION ----
    let location = '';
    const locationPatterns = [
        // "City, State" or "City, Country" near the top of the resume
        /(?:located?\s+(?:in|at)\s+)?([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?,\s*[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/,
        // Common Indian cities
        /\b(Bangalore|Bengaluru|Mumbai|Delhi|Hyderabad|Chennai|Pune|Kolkata|Ahmedabad|Jaipur|Noida|Gurgaon|Gurugram|Lucknow|Chandigarh|Indore|Bhopal|Kochi|Coimbatore)(?:\s*,\s*[A-Za-z ]+)?\b/i,
    ];
    // Only search in the first 10 lines for location (usually in header)
    const headerText = lines.slice(0, 10).join(' ');
    for (const pattern of locationPatterns) {
        const match = headerText.match(pattern);
        if (match) {
            location = (match[1] || match[0]).trim();
            break;
        }
    }

    // ---- 5. EXTRACT BIO / PROFESSIONAL SUMMARY ----
    let bio = '';
    // Look for explicit summary section headers
    const summaryHeaders = ['summary', 'professional summary', 'objective', 'about me', 'profile', 'about'];
    let foundSummarySection = false;
    for (let i = 0; i < lines.length; i++) {
        const lowerLine = lines[i].toLowerCase().replace(/[^a-z\s]/g, '').trim();
        if (summaryHeaders.some(h => lowerLine === h || lowerLine.startsWith(h))) {
            // Grab the next 1-3 lines as the bio
            let summaryLines = [];
            for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
                if (lines[j].split(' ').length > 5) { // Must be a real sentence
                    summaryLines.push(lines[j]);
                } else {
                    break; // Stop at next section header or short line
                }
            }
            if (summaryLines.length > 0) {
                bio = summaryLines.join(' ');
                foundSummarySection = true;
                break;
            }
        }
    }
    // Fallback: grab first paragraph with >10 words
    if (!foundSummarySection) {
        for (let i = 0; i < Math.min(20, lines.length); i++) {
            if (lines[i].split(' ').length > 10) {
                bio = lines[i];
                if (lines[i + 1] && lines[i + 1].split(' ').length > 10) {
                    bio += ' ' + lines[i + 1];
                }
                break;
            }
        }
    }
    if (!bio && text.length > 0) {
        bio = text.substring(0, 300).replace(/\n/g, ' ') + '...';
    }

    // ---- 6. EXTRACT SKILLS ----
    const extractedSkills = new Set();
    COMMON_SKILLS.forEach(skill => {
        // Escape special regex characters in the skill name
        const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
        if (regex.test(fullText)) {
            extractedSkills.add(skill);
        }
    });

    // ---- 7. EXTRACT EDUCATION ----
    let education = [];
    const eduKeywords = [
        'bachelor', 'master', 'phd', 'ph.d', 'bsc', 'msc', 'b.sc', 'm.sc',
        'b.tech', 'btech', 'm.tech', 'mtech', 'b.e.', 'b.e', 'm.e.',
        'bba', 'mba', 'bca', 'mca', 'b.a.', 'b.a', 'm.a.', 'b.com', 'm.com',
        'diploma', 'associate', 'doctorate',
        'university', 'college', 'institute', 'school of', 'academy'
    ];
    for (let i = 0; i < lines.length; i++) {
        const lowerLine = lines[i].toLowerCase();
        if (eduKeywords.some(kw => lowerLine.includes(kw)) && lines[i].length < 120) {
            // Try to combine with the next line if it looks like a continuation (year, GPA, etc.)
            let entry = lines[i];
            if (lines[i + 1]) {
                const nextLower = lines[i + 1].toLowerCase();
                if (/\d{4}/.test(nextLower) || nextLower.includes('gpa') || nextLower.includes('cgpa')) {
                    entry += ' | ' + lines[i + 1];
                }
            }
            if (education.length < 3 && !education.some(e => e === entry)) {
                education.push(entry);
            }
        }
    }

    // ---- 8. EXTRACT EXPERIENCE LEVEL ----
    let experience = '';
    // Pattern 1: Explicit "X years of experience"
    const expMatch = lowerText.match(/(\d+)\+?\s*years?\s+(?:of\s+)?experience/);
    if (expMatch) {
        experience = `${expMatch[1]}+ years`;
    }
    // Pattern 2: "X+ years" standalone
    if (!experience) {
        const yearsMatch = lowerText.match(/(\d+)\+?\s*years?\s+(?:in|of|working)/);
        if (yearsMatch) {
            experience = `${yearsMatch[1]}+ years`;
        }
    }
    // Pattern 3: Infer from seniority keywords
    if (!experience) {
        if (lowerText.includes('senior') || lowerText.includes('lead') || lowerText.includes('principal')) {
            experience = 'Senior Level';
        } else if (lowerText.includes('junior') || lowerText.includes('intern') || lowerText.includes('trainee')) {
            experience = 'Junior Level';
        } else if (lowerText.includes('mid-level') || lowerText.includes('mid level')) {
            experience = 'Mid Level';
        } else if (lowerText.includes('fresher') || lowerText.includes('fresh graduate')) {
            experience = 'Fresher';
        }
    }

    // ---- 9. EXTRACT LINKS (GitHub, LinkedIn, Portfolio) ----
    let githubLink = '';
    let linkedinLink = '';
    let portfolio = '';

    const urlRegex = /https?:\/\/[^\s,)]+/gi;
    const urls = fullText.match(urlRegex) || [];

    for (const url of urls) {
        const lowerUrl = url.toLowerCase();
        if (lowerUrl.includes('github.com') && !githubLink) {
            githubLink = url;
        } else if (lowerUrl.includes('linkedin.com') && !linkedinLink) {
            linkedinLink = url;
        } else if (!lowerUrl.includes('verify.') && !lowerUrl.includes('google.com') &&
                   !lowerUrl.includes('mailto:') && !portfolio) {
            portfolio = url;
        }
    }

    // Also check for "github.com/username" without https://
    if (!githubLink) {
        const ghMatch = fullText.match(/github\.com\/[a-zA-Z0-9_-]+/i);
        if (ghMatch) githubLink = 'https://' + ghMatch[0];
    }
    if (!linkedinLink) {
        const liMatch = fullText.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
        if (liMatch) linkedinLink = 'https://' + liMatch[0];
    }

    return {
        name,
        email,
        phone,
        location,
        bio,
        skills: Array.from(extractedSkills).slice(0, 15),
        education,
        experience: experience || 'Entry Level',
        githubLink,
        linkedinLink,
        portfolio
    };
}

// ============================================================================
// MAIN ROUTE — Heuristic resume parsing
// ============================================================================
router.post('/resume', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }

        // Step 1: Extract raw text from the PDF buffer
        const data = await pdf(req.file.buffer);
        const text = data.text;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ success: false, error: 'Could not extract text from PDF. The file may be image-based or empty.' });
        }

        // Step 2: Run heuristic parsing
        const parsedData = parseResume(text);
        console.log('✅ Resume parsed successfully using heuristic engine');

        res.json({
            success: true,
            method: 'heuristic',
            data: parsedData
        });

    } catch (error) {
        console.error('Error parsing resume:', error);
        res.status(500).json({ success: false, error: 'Failed to parse resume. Make sure it is a valid PDF.' });
    }
});

module.exports = router;
