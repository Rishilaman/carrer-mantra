import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const createRecruiter = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const email = 'hr@example.com';
        const password = 'password123';
        const name = 'HR Manager';

        // Check if exists
        let user = await User.findOne({ email });
        if (user) {
            console.log('User already exists, updating role...');
            user.role = 'recruiter';
            await user.save();
        } else {
            console.log('Creating new recruiter...');
            user = new User({ name, email, password, role: 'recruiter' });
            await user.save();
        }

        console.log('Recruiter account ready:');
        console.log('Email:', email);
        console.log('Password:', password);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

createRecruiter();
