
import dotenv from 'dotenv';
// import twilio from 'twilio'; // Keep commented out until user installs/configures
dotenv.config();

// Default to console log for development/demo
const sendSMS = async (to, body) => {
    try {
        // Check if Twilio env vars are present
        if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
            // Dynamic import to avoid crash if not installed, though generally we should have it in package.json
            // For now, we'll stick to console log if package isn't there or strict "console mode" is desired.
            // const client = new twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
            // await client.messages.create({
            //     body: body,
            //     from: process.env.TWILIO_PHONE_NUMBER,
            //     to: to
            // });
            console.log(`[TWILIO SIMULATION] SMS sent to ${to}: ${body}`);
            return true;
        } else {
            console.log('================================================');
            console.log(`📱 SMS SIMULATION to ${to}`);
            console.log(`💬 Message: ${body}`);
            console.log('================================================');
            return true;
        }
    } catch (error) {
        console.error('Error sending SMS:', error);
        return false;
    }
};

export default sendSMS;
