
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

async function testCreateJob() {
    try {
        // 1. Register/Login as Recruiter
        const timestamp = Date.now();
        const recruiterCreds = {
            name: `Recruiter JobTest ${timestamp}`,
            email: `recruiter_job_${timestamp}@test.com`,
            password: 'password123',
            role: 'recruiter',
            phoneNumber: `888${timestamp.toString().slice(-7)}`
        };

        console.log('👤 Creating temporary recruiter...');
        const authRes = await axios.post(`${API_URL}/auth/register`, recruiterCreds);
        const token = authRes.data.token;
        console.log('✅ Recruiter created & logged in.');

        // 2. Create Job
        const jobData = {
            title: 'Senior React Developer',
            company: 'Tech Corp',
            location: 'Remote',
            type: 'Full-time',
            description: 'We are looking for a React expert.',
            requirements: 'React, Node.js, TypeScript',
            salary: '$120k - $150k'
        };

        console.log('📝 Posting a job...');
        const jobRes = await axios.post(`${API_URL}/jobs`, jobData, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ Job posted successfully:', jobRes.data);

    } catch (error) {
        console.error('❌ Job Creation Failed:', error.response ? error.response.data : error.message);
    }
}

testCreateJob();
