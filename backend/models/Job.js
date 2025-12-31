import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    company: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String, // Full-time, Part-time, Internship
        required: true
    },
    description: {
        type: String,
        required: true
    },
    requirements: [{
        type: String
    }],
    salary: {
        type: String
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'closed'],
        default: 'active'
    },
    customQuestions: [{
        question: { type: String, required: true },
        type: { type: String, default: 'text' }, // text, number, boolean
        required: { type: Boolean, default: true }
    }]
}, {
    timestamps: true
});

export default mongoose.model('Job', jobSchema);
