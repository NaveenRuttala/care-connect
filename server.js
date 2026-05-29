// server.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

// --- Initialization ---
const app = express();
app.use(cors()); // Allow requests from the frontend
app.use(express.json()); // Allow server to accept JSON data

// --- Twilio Credentials ---
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

if (!accountSid || !authToken || !twilioNumber) {
    console.error("Twilio credentials are not set in the .env file. Please check and restart the server.");
    process.exit(1);
}
const client = twilio(accountSid, authToken);

// --- In-memory storage for OTPs ---
// In a real production app, you would use a database like Redis for this.
const otpStore = {};

// --- API Endpoints ---

// 1. Endpoint to send an OTP
app.post('/send-otp', async (req, res) => {
    const { phone } = req.body;
    if (!phone) {
        return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }

    // Add India's country code if not present
    const fullPhoneNumber = phone.startsWith('+91') ? phone : `+91${phone}`;
    
    // Generate a random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store the OTP for verification later
    otpStore[fullPhoneNumber] = otp;
    console.log(`Generated OTP for ${fullPhoneNumber}: ${otp}`); // For easy testing in the console

    try {
        await client.messages.create({
            body: `Your CareConnect OTP is: ${otp}`,
            from: twilioNumber,
            to: fullPhoneNumber
        });
        res.json({ success: true, message: 'OTP sent successfully.' });
    } catch (error) {
        console.error('Error sending OTP via Twilio:', error.message);
        res.status(500).json({ success: false, message: 'Failed to send OTP.', error: error.message });
    }
});

// 2. Endpoint to verify the OTP
app.post('/verify-otp', (req, res) => {
    const { phone, otp } = req.body;
    const fullPhoneNumber = phone.startsWith('+91') ? phone : `+91${phone}`;

    if (otpStore[fullPhoneNumber] && otpStore[fullPhoneNumber] === otp) {
        // OTP is correct, clear it from storage
        delete otpStore[fullPhoneNumber];
        res.json({ success: true, message: 'OTP verified successfully.' });
    } else {
        res.status(400).json({ success: false, message: 'Invalid OTP.' });
    }
});

// 3. Endpoint to send order confirmation
app.post('/send-order-confirmation', async (req, res) => {
    const { phone, agentName, service } = req.body;
    const fullPhoneNumber = phone.startsWith('+91') ? phone : `+91${phone}`;
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const messageBody = `Your CareConnect order for '${service}' placed on ${today} is confirmed. Our agent, ${agentName}, is on the way.`;

    try {
        await client.messages.create({
            body: messageBody,
            from: twilioNumber,
            to: fullPhoneNumber
        });
        res.json({ success: true, message: 'Order confirmation sent.' });
    } catch (error) {
        console.error('Error sending order confirmation:', error.message);
        res.status(500).json({ success: false, message: 'Failed to send confirmation.', error: error.message });
    }
});


// --- Start Server ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ Server is running on http://localhost:${PORT}`);
    console.log("Waiting for requests...");
});