
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';

async function testRecruiterSignup() {
    const timestamp = Date.now();
    const payload = {
        name: `Recruiter Test ${timestamp}`,
        email: `hr_${timestamp}@test.com`,
        password: 'password123',
        role: 'recruiter',
        phoneNumber: `999${timestamp.toString().slice(-7)}` // Unique phone
    };

    console.log('🚀 Attempting Recruiter Signup with:', payload);

    try {
        const res = await axios.post(`${API_URL}/register`, payload);
        console.log('✅ Signup Success:', res.data);
    } catch (error) {
        if (error.response) {
            console.log('❌ Signup Failed Status:', error.response.status);
            console.log('❌ Signup Failed Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('❌ Signup Failed Message:', error.message);
        }
    }
}

testRecruiterSignup();
