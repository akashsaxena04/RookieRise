const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    salary: { type: String },
    type: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'], required: true },
    experience: { type: String },
    deadline: { type: Date },
    postedDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    embedding: { type: [Number], default: [] }, // NEW: Vector embedding for Semantic Matchmaking
    riskAssessment: {
        score: { type: Number, default: 0 },
        severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'low' },
        decision: { type: String, default: 'approved' },
        reasons: { type: [String], default: [] },
        checks: { type: [mongoose.Schema.Types.Mixed], default: [] },
        ruleSetVersion: { type: String, default: '1.0.0' },
        checkedAt: { type: Date }
    }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
