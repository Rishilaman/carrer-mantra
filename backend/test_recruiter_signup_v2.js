
import axios from 'axios';
import fs from 'fs';

const API_URL = 'http://localhost:3001/api/auth';

async function testRecruiterSignup() {
    const timestamp = Date.now();
    const payload = {
        name: `Recruiter Test ${timestamp}`,
        email: `hr_${timestamp}@test.com`,
        password: 'password123',
        role: 'recruiter',
        phoneNumber: `999${timestamp.toString().slice(-7)}`
    };

    console.log('🚀 Attempting Recruiter Signup...');

    try {
        const res = await axios.post(`${API_URL}/register`, payload);
        console.log('✅ Signup Success:', res.data);
    } catch (error) {
        let errorLog = `Error: ${error.message}\n`;
        if (error.response) {
            errorLog += `Status: ${error.response.status}\n`;
            errorLog += `Data: ${JSON.stringify(error.response.data, null, 2)}\n`;
        }
        fs.writeFileSync('signup_error.log', errorLog);
        console.log('❌ Signup Failed. Check signup_error.log');
    }
}

testRecruiterSignup();
