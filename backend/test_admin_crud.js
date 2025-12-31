
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

async function testAdminUserManagement() {
    try {
        // 1. Login as Admin
        console.log('🛡️ Logging in as Admin...');
        const adminRes = await axios.post(`${API_URL}/admin/login`, {
            username: 'admin',
            password: 'admin123'
        });
        const token = adminRes.data.token;
        console.log('✅ Admin Logged In.');

        // 2. Create a dummy user to delete
        const timestamp = Date.now();
        const userPayload = {
            name: `User To Delete ${timestamp}`,
            email: `delete_me_${timestamp}@test.com`,
            password: 'password123',
            role: 'student',
            phoneNumber: `777${timestamp.toString().slice(-7)}`
        };

        // We use admin endpoint to create user if available, or just register normally
        // AdminDashboard uses POST /api/admin/users to create.
        console.log('👤 Creating user via Admin API...');
        const createRes = await axios.post(`${API_URL}/admin/users`, userPayload, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const userId = createRes.data.id || createRes.data._id;
        console.log(`✅ User created: ${userId}`);

        // 3. Delete the user
        console.log(`🗑️ Deleting user ${userId}...`);
        await axios.delete(`${API_URL}/admin/users/${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ User deleted successfully.');

    } catch (error) {
        console.error('❌ Admin CRUD Failed:', error.response ? error.response.data : error.message);
    }
}

testAdminUserManagement();
