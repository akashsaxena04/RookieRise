const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rookierise';

const createDemos = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // Check and create John
        const johnExists = await User.findOne({ email: 'john@example.com' });
        if (!johnExists) {
            await User.create({
                name: 'John Rookie',
                email: 'john@example.com',
                password: hashedPassword,
                type: 'rookie',
                location: 'New York, NY',
                bio: 'A passionate rookie looking for my first tech role!'
            });
            console.log('Created John Rookie');
        } else {
            console.log('John already exists');
        }

        // Check and create Recruiter
        const recruiterExists = await User.findOne({ email: 'recruiter@tech.com' });
        if (!recruiterExists) {
            await User.create({
                name: 'Tech Recruiter',
                email: 'recruiter@tech.com',
                password: hashedPassword,
                type: 'recruiter',
                company: 'TechCorp',
                location: 'San Francisco, CA',
                bio: 'Hiring the best tech talent.'
            });
            console.log('Created Tech Recruiter');
        } else {
            console.log('Recruiter already exists');
        }

        console.log('Demo accounts check complete!');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

createDemos();
