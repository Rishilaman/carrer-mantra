
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';

async function testSignupDebug() {
    console.log('🚀 Starting Signup Debug Test...');
    const uniqueId = Math.floor(Math.random() * 100000);
    const userPayload = {
        name: 'Debug User',
        email: `debug_${uniqueId}@test.com`,
        password: 'password123',
        role: 'student',
        phoneNumber: `+1555${uniqueId}`
    };

    try {
        console.log('📤 Sending Registration Request:', userPayload);
        const res = await axios.post(`${API_URL}/register`, userPayload);

        console.log('✅ Response Status:', res.status);
        console.log('✅ Response Data:', res.data);

        if (res.data.message && res.data.message.includes('Verification code sent')) {
            console.log('🎉 SUCCESS: OTP sent message received.');
        } else {
            console.error('❌ FAILURE: Did not receive expected OTP message.');
        }

    } catch (error) {
        if (error.response) {
            console.error('❌ Server Error:', error.response.status, error.response.data);
        } else {
            console.error('❌ Network/Client Error:', error.message);
        }
    }
}

testSignupDebug();
