
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';
const TEST_USER = {
    name: 'Test Setup User',
    email: `test_${Date.now()}@example.com`,
    password: 'password123',
    role: 'student',
    phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`
};

async function testOtpFlow() {
    console.log('🚀 Starting OTP Flow Test...');
    console.log('👤 User:', TEST_USER);

    try {
        // 1. Register
        console.log('\nTesting Registration...');
        const regRes = await axios.post(`${API_URL}/register`, TEST_USER);
        console.log('✅ Registration Response:', regRes.data);

        if (!regRes.data.message.includes('Verification code sent')) {
            throw new Error('Registration did not return expected message');
        }

        const debugOtp = regRes.data.debugOtp;
        if (!debugOtp) {
            console.log('⚠️ No debug OTP returned (expected if simulated). Please check server logs for OTP.');
            return; // Can't proceed automatically without OTP
        }
        console.log('🔑 Received Debug OTP:', debugOtp);

        // 2. Try Login (Should Fail)
        console.log('\nTesting Login (Unverified)...');
        try {
            await axios.post(`${API_URL}/login`, {
                email: TEST_USER.email,
                password: TEST_USER.password
            });
            throw new Error('Login should have failed!');
        } catch (error) {
            if (error.response && error.response.data.isUnverified) {
                console.log('✅ Login failed as expected (Unverified).');
            } else {
                throw error;
            }
        }

        // 3. Verify OTP
        console.log('\nTesting OTP Verification...');
        const verifyRes = await axios.post(`${API_URL}/verify-otp`, {
            phoneNumber: TEST_USER.phoneNumber,
            otp: debugOtp
        });
        console.log('✅ Verification Response:', verifyRes.data);

        if (!verifyRes.data.token) {
            throw new Error('Verification did not return token');
        }

        // 4. Login Again (Should Succeed)
        console.log('\nTesting Login (Verified)...');
        const loginRes = await axios.post(`${API_URL}/login`, {
            email: TEST_USER.email,
            password: TEST_USER.password
        });
        console.log('✅ Login Successful!', loginRes.data.user.email);

        console.log('\n🎉 OTP Flow Test Passed!');

    } catch (error) {
        if (error.response) {
            console.error('❌ Request Failed:', error.response.data);
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

testOtpFlow();
