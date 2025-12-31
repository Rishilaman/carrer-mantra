
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';
const TARGET_PHONE = '9122272229'; // User provided number

async function checkSpecificUser() {
    console.log(`🚀 Checking User: ${TARGET_PHONE}`);

    // 1. Try Registering
    try {
        const res = await axios.post(`${API_URL}/register`, {
            name: 'Check User',
            email: `check_${Date.now()}@test.com`,
            password: 'password123',
            role: 'student',
            phoneNumber: TARGET_PHONE
        });
        console.log('✅ Registration Successful (New User)');
        console.log('🔑 OTP:', res.data.debugOtp || 'Not visible');
    } catch (error) {
        if (error.response && error.response.data) {
            console.log('ℹ️ Registration Result:', error.response.data.error);

            // If user exists, try to see if they are verified by logging in
            if (error.response.data.error.includes('exists')) {
                console.log('👉 User exists. Checking verification status via Login...');
                await checkLogin();
            }
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

async function checkLogin() {
    try {
        // We don't know the password, so this might fail on password, 
        // BUT if they are unverified, we'll get a specific error before password check usually (depending on implementation order).
        // Actually my implementation checks user existence -> verification -> password.
        // So if I send a dummy password, and get "Invalid email or password", they are VERIFIED.
        // If I get "Account not verified", they are UNVERIFIED.

        // Wait, I need the email to login. Use a dummy email? No, findOne({email}) is used.
        // I can't check login status easily without knowing their email.

        // let's try Resend OTP. If it works, they are unverified. If it says "already verified", then they are verified.
        console.log('🔄 Attempting Resend OTP to check status...');
        const res = await axios.post(`${API_URL}/resend-otp`, { phoneNumber: TARGET_PHONE });
        console.log('✅ Resend OTP Success:', res.data);
        console.log('👉 Status: User is UNVERIFIED.');
        console.log('🔑 New OTP:', res.data.debugOtp);

    } catch (error) {
        if (error.response) {
            console.log('ℹ️ Resend OTP Result:', error.response.data.error);
            if (error.response.data.error.includes('already verified')) {
                console.log('✅ Status: User is VERIFIED.');
            } else if (error.response.data.error.includes('not found')) {
                console.log('❌ Status: User NOT FOUND (strange if registration said exists).');
            }
        }
    }
}

checkSpecificUser();
