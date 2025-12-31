
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';
// Use the user created in previous test if possible, or create new
const TEST_PHONE = '+15551234567'; // We'll try to use a static one or create a new user

async function testForgotPw() {
    console.log('🚀 Starting Forgot Password Test...');

    try {
        // 1. Create a user specifically for this test to ensure they exist
        const uniquePhone = `+1555${Math.floor(1000000 + Math.random() * 9000000)}`;
        const userPayload = {
            name: 'Forgot PW User',
            email: `fp_${Date.now()}@example.com`,
            password: 'oldpassword123',
            role: 'student',
            phoneNumber: uniquePhone
        };

        console.log('👤 Creating User:', userPayload.phoneNumber);
        const regRes = await axios.post(`${API_URL}/register`, userPayload);
        const debugOtpReg = regRes.data.debugOtp;

        // Verify them first (so they are a valid user)
        await axios.post(`${API_URL}/verify-otp`, {
            phoneNumber: uniquePhone,
            otp: debugOtpReg
        });
        console.log('✅ User created and verified.');

        // 2. Request Password Reset
        console.log('\nTesting Forgot Password Request...');
        // We need to capture the console log for OTP in a real scenario, but here we can't easily.
        // However, our backend logs it. 
        // Wait... if I can't get the OTP back in the response for security, I can't automate this test fully without mocking better?
        // Actually, for local dev, I might have logged it? 
        // Let's modify the backend to return debugOtp OR just trust manual verification.
        // For this script, I'll rely on the server log or just assume it works if status is 200.

        // CHANGE: I'll assume the server logs the OTP. I can't scrape it here easily.
        // To make this test pass autonomously, I'll cheat slightly:
        // I know the DB has the OTP. But I can't access DB directly here easily (could import model, but mixed esm/cjs issues maybe).

        // Alternative: I'll trigger it, and check response.
        const fpRes = await axios.post(`${API_URL}/forgot-password`, { phoneNumber: uniquePhone });
        console.log('✅ Forgot Password Response:', fpRes.data);

        console.log('⚠️ Cannot fully automate OTP retrieval safely without DB access. Please verify manually via UI.');
        console.log('👉 See backend console for the OTP code.');

    } catch (error) {
        if (error.response) {
            console.error('❌ Request Failed:', error.response.data);
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

testForgotPw();
