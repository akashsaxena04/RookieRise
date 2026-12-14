const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Job = require('./models/Job');
const Experience = require('./models/Experience');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rookierise';

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);

const getSampleJobs = (techRecruiterId, googleRecruiterId) => [
  {
    recruiterId: techRecruiterId,
    title: 'Business Development Executive (BDE)',
    company: 'GrowthPulse Solutions',
    location: 'Bengaluru, India (Hybrid)',
    description:
      '<p>Drive B2B client acquisition, qualify inbound leads, conduct product demos, and build long-term enterprise partnerships across SaaS verticals.</p><p>Ideal for energetic graduates who enjoy consultative selling and measurable targets.</p>',
    requirements: ['BDE', 'B2B Sales', 'Lead Generation', 'CRM', 'Cold Outreach', 'Negotiation'],
    salary: '₹4.5 LPA - ₹6.5 LPA',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(1),
    status: 'open',
  },
  {
    recruiterId: techRecruiterId,
    title: 'Junior Frontend Developer',
    company: 'TechCorp',
    location: 'Remote',
    description:
      '<p>Collaborate with product designers and backend engineers to build responsive, accessible React interfaces for our early-career hiring platform.</p>',
    requirements: ['React', 'JavaScript', 'Tailwind CSS', 'REST APIs', 'Git'],
    salary: '$65,000 - $80,000',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(3),
    status: 'open',
  },
  {
    recruiterId: techRecruiterId,
    title: 'Associate Business Development Representative',
    company: 'CloudScale SaaS',
    location: 'Mumbai, India (On-site)',
    description:
      '<p>Partner with Account Executives to research target accounts, craft personalized outbound campaigns, and schedule discovery calls for our BDE pipeline.</p>',
    requirements: ['BDE', 'Client Acquisition', 'HubSpot', 'Sales Pitching', 'Market Research'],
    salary: '₹5 LPA - ₹7 LPA',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(5),
    status: 'open',
  },
  {
    recruiterId: googleRecruiterId,
    title: 'Product & UI/UX Designer',
    company: 'StudioCraft Labs',
    location: 'Remote',
    description:
      '<p>Design clean user flows, wireframes, and interactive Figma prototypes for web and mobile products alongside senior product designers.</p>',
    requirements: ['Figma', 'UI Design', 'Wireframing', 'User Research', 'Prototyping'],
    salary: '$55,000 - $70,000',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(8),
    status: 'open',
  },
  {
    recruiterId: techRecruiterId,
    title: 'Digital Marketing & Growth Associate',
    company: 'BrandBridge Media',
    location: 'Delhi NCR (Hybrid)',
    description:
      '<p>Plan and execute SEO, paid social campaigns, and email funnels. Track conversion metrics in Google Analytics and optimize campaign ROI.</p>',
    requirements: ['Marketing', 'SEO', 'Performance Marketing', 'Google Analytics', 'Content Strategy'],
    salary: '₹4 LPA - ₹5.5 LPA',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(12),
    status: 'open',
  },
  {
    recruiterId: googleRecruiterId,
    title: 'Junior Data Analyst',
    company: 'MetricFlow Analytics',
    location: 'Hyderabad, India (Hybrid)',
    description:
      '<p>Query production datasets using SQL and Python, build executive dashboards in Power BI, and uncover actionable business trends for stakeholders.</p>',
    requirements: ['Data', 'SQL', 'Python', 'Excel', 'Power BI'],
    salary: '₹5.5 LPA - ₹7.5 LPA',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(18),
    status: 'open',
  },
  {
    recruiterId: techRecruiterId,
    title: 'HR & Talent Acquisition Intern',
    company: 'PeopleFirst Tech',
    location: 'Pune, India (Hybrid)',
    description:
      '<p>Assist the recruitment team with candidate sourcing, resume screening, interview coordination, and onboarding operations.</p>',
    requirements: ['Operations', 'Talent Sourcing', 'Candidate Screening', 'Communication'],
    salary: '₹18,000 / month',
    type: 'Internship',
    experience: 'Entry Level',
    postedDate: hoursAgo(24),
    status: 'open',
  },
  {
    recruiterId: techRecruiterId,
    title: 'Junior Financial Analyst',
    company: 'FinLedger Partners',
    location: 'Mumbai, India (On-site)',
    description:
      '<p>Support monthly financial reporting, variance analysis, budgeting models in Excel, and quarterly investor decks.</p>',
    requirements: ['Finance', 'Financial Modeling', 'Excel', 'Accounting', 'Reporting'],
    salary: '₹6 LPA - ₹8 LPA',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(30),
    status: 'open',
  },
  {
    recruiterId: techRecruiterId,
    title: 'Operations & Logistics Coordinator',
    company: 'SwiftCart Logistics',
    location: 'Bengaluru, India (On-site)',
    description:
      '<p>Coordinate daily fulfillment operations, manage vendor SLAs, and streamline regional dispatch workflows.</p>',
    requirements: ['Operations', 'Excel', 'Vendor Management', 'Logistics', 'Process Improvement'],
    salary: '₹4.2 LPA - ₹5.8 LPA',
    type: 'Full-time',
    experience: 'Entry Level',
    postedDate: hoursAgo(36),
    status: 'open',
  },
  {
    recruiterId: googleRecruiterId,
    title: 'Software Engineering Intern (Full Stack)',
    company: 'Google',
    location: 'Remote',
    description:
      '<p>Build full-stack web features using React, Node.js, and MongoDB with mentorship from senior engineers.</p>',
    requirements: ['Developer', 'React', 'Node.js', 'MongoDB', 'JavaScript'],
    salary: '$40 / hour',
    type: 'Internship',
    experience: 'Entry Level',
    postedDate: hoursAgo(42),
    status: 'open',
  },
];

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    let googleRecruiter = await User.findOne({ email: 'recruiter@google.com' });
    if (!googleRecruiter) {
      googleRecruiter = await User.create({
        name: 'Google Recruiter',
        email: 'recruiter@google.com',
        password: hashedPassword,
        type: 'recruiter',
        company: 'Google',
        location: 'Mountain View, CA',
        bio: 'Hiring the best talent for engineering roles.',
      });
    }

    let techRecruiter = await User.findOne({ email: 'recruiter@tech.com' });
    if (!techRecruiter) {
      techRecruiter = await User.create({
        name: 'Tech Recruiter',
        email: 'recruiter@tech.com',
        password: hashedPassword,
        type: 'recruiter',
        company: 'TechCorp',
        location: 'San Francisco, CA',
        bio: 'Hiring ambitious entry-level talent across engineering, BDE, design, and operations.',
      });
    }

    let johnUser = await User.findOne({ email: 'john@example.com' });
    if (!johnUser) {
      johnUser = await User.create({
        name: 'John Rookie',
        email: 'john@example.com',
        password: hashedPassword,
        type: 'rookie',
        location: 'New York, NY',
        bio: 'A passionate rookie looking for my first tech role!',
        skills: ['React', 'JavaScript', 'Node.js', 'SQL'],
      });
    }

    const sampleJobs = getSampleJobs(techRecruiter._id, googleRecruiter._id);
    let inserted = 0;

    for (const item of sampleJobs) {
      const exists = await Job.findOne({ title: item.title, company: item.company });
      if (!exists) {
        await Job.create(item);
        inserted++;
      }
    }

    const existingExpCount = await Experience.countDocuments();
    if (existingExpCount === 0) {
      await Experience.create([
        {
          rookieId: johnUser._id,
          companyName: 'GrowthPulse Solutions',
          roleTitle: 'Business Development Executive (BDE)',
          employmentStatus: 'interviewed',
          rating: 5,
          experience:
            'Clear two-round interview focused on real B2B cold outreach scenarios. Recruiter shared compensation structure upfront with zero hidden conditions.',
          improvements: 'Would appreciate faster scheduling between round one and round two.',
          recruiterReply: 'Thank you for the feedback! We have streamlined our interview calendar slots this quarter.',
        },
        {
          rookieId: johnUser._id,
          companyName: 'TechCorp',
          roleTitle: 'Junior Frontend Developer',
          employmentStatus: 'offered',
          rating: 5,
          experience:
            'Take-home React UI task was practical and took under 3 hours. Engineering lead walked through my code live and answered every question honestly.',
          improvements: 'None — one of the most transparent entry-level interviews I had.',
        },
        {
          rookieId: johnUser._id,
          companyName: 'CloudScale SaaS',
          roleTitle: 'Associate Business Development Representative',
          employmentStatus: 'working',
          rating: 4,
          experience:
            'Strong onboarding playbook for fresh graduates. Weekly call-review coaching helped me ramp up my SaaS demo skills quickly.',
          improvements: 'More structured documentation for HubSpot territory handoffs.',
        },
        {
          rookieId: johnUser._id,
          companyName: 'MetricFlow Analytics',
          roleTitle: 'Junior Data Analyst',
          employmentStatus: 'applied',
          rating: 3,
          experience:
            'Prompt automated acknowledgment and clear SQL assessment expectations, though final feedback took two weeks.',
          improvements: 'Faster turnaround after technical assessment submission.',
        },
      ]);
      console.log('Seeded 4 sample candidate experiences.');
    }

    console.log(`Seed complete! Inserted ${inserted} new multi-domain jobs.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
