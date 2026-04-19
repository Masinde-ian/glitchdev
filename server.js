require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Email Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// =====================
// API ROUTES
// =====================

// Contact Form Submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, service, budget, message } = req.body;

    // Validate
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Send email notification to you
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'GlitchDev <hello@glitchdev.com>',
      to: process.env.EMAIL_TO || 'hello@glitchdev.com',
      subject: `New Inquiry - ${service || 'General'} - From: ${name}`,
      html: `
        <h2 style="color: #1a1a2e;">New Contact Form Submission</h2>
        <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;"><strong>Name:</strong></td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;"><strong>Email:</strong></td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${email}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;"><strong>Service:</strong></td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${service || 'Not specified'}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;"><strong>Budget:</strong></td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${budget || 'Not specified'}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;"><strong>Message:</strong></td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${message}</td>
          </tr>
        </table>
        <p style="color: #666; font-size: 14px; margin-top: 20px;">
          Submitted: ${new Date().toLocaleString()}
        </p>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ success: true, message: 'Form submitted successfully' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve static files
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║               GlitchDev Server Running                     ║
╠═════════════════════════════════════════════════════════════���═╣
║  Local:    http://localhost:${PORT}                          ║
║  Email:    ${process.env.SMTP_USER.includes('placeholder') ? 'Not Configured' : process.env.SMTP_USER}
╚═══════════════════════════════════════════════════════════════╝
  `);
});