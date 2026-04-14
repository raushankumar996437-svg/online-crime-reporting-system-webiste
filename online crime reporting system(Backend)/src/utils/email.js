// src/utils/email.js
const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host:   process.env.EMAIL_HOST  || 'smtp.gmail.com',
    port:   process.env.EMAIL_PORT  || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendOTPEmail = async ({ to, otp, type, name }) => {
  const transporter = createTransporter();
  const subject = type === 'password_reset'
    ? 'SURAKSHA — Password Reset OTP'
    : 'SURAKSHA — Email Verification OTP';

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family:'Segoe UI',Arial,sans-serif;background:#020B18;margin:0;padding:20px;">
      <div style="max-width:500px;margin:0 auto;background:#040F20;border:1px solid rgba(0,229,255,0.2);padding:40px;border-radius:4px;">
        <div style="text-align:center;margin-bottom:30px;">
          <div style="font-size:40px;margin-bottom:10px;">🛡️</div>
          <h1 style="color:#00E5FF;font-size:24px;letter-spacing:4px;margin:0;">SURAKSHA</h1>
          <p style="color:#90A4AE;font-size:12px;letter-spacing:2px;margin:5px 0 0;">NATIONAL CRIME REPORTING PORTAL</p>
        </div>
        <p style="color:#E0F7FA;font-size:15px;">Hello ${name || 'User'},</p>
        <p style="color:#90A4AE;font-size:14px;line-height:1.6;">
          ${type === 'password_reset'
            ? 'You requested a password reset for your SURAKSHA account. Use the OTP below:'
            : 'Please verify your email address using the OTP below:'}
        </p>
        <div style="text-align:center;margin:30px 0;">
          <div style="background:rgba(0,229,255,0.08);border:2px solid rgba(0,229,255,0.3);display:inline-block;padding:20px 40px;letter-spacing:12px;">
            <span style="font-size:36px;font-weight:700;color:#00E5FF;font-family:monospace;">${otp}</span>
          </div>
        </div>
        <p style="color:#90A4AE;font-size:13px;text-align:center;">This OTP is valid for <strong style="color:#FFD600;">10 minutes</strong>. Do not share it with anyone.</p>
        <hr style="border:none;border-top:1px solid rgba(0,229,255,0.1);margin:20px 0;">
        <p style="color:#546E7A;font-size:12px;text-align:center;">If you did not request this, please ignore this email or contact support immediately.<br>© ${new Date().getFullYear()} SURAKSHA — Government of India</p>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from:    `"SURAKSHA Portal" <${process.env.EMAIL_FROM || 'noreply@suraksha.gov.in'}>`,
    to,
    subject,
    html
  });
};

const sendCaseUpdateEmail = async ({ to, name, caseId, updateTitle, updateDesc }) => {
  const transporter = createTransporter();
  const html = `
    <!DOCTYPE html><html><body style="font-family:'Segoe UI',Arial,sans-serif;background:#020B18;padding:20px;">
      <div style="max-width:500px;margin:0 auto;background:#040F20;border:1px solid rgba(0,229,255,0.2);padding:40px;">
        <h1 style="color:#00E5FF;font-size:20px;letter-spacing:3px;">🛡️ SURAKSHA</h1>
        <p style="color:#E0F7FA;">Hello ${name},</p>
        <p style="color:#90A4AE;">Your case <strong style="color:#00E5FF;font-family:monospace;">${caseId}</strong> has been updated:</p>
        <div style="background:rgba(0,229,255,0.05);border-left:3px solid #00E5FF;padding:15px;margin:20px 0;">
          <h3 style="color:#00E5FF;margin:0 0 8px;">${updateTitle}</h3>
          <p style="color:#90A4AE;margin:0;font-size:14px;">${updateDesc}</p>
        </div>
        <p style="color:#90A4AE;font-size:13px;">Login to the portal to view full details and track your case progress.</p>
      </div>
    </body></html>
  `;

  await transporter.sendMail({
    from:    `"SURAKSHA Portal" <${process.env.EMAIL_FROM || 'noreply@suraksha.gov.in'}>`,
    to,
    subject: `SURAKSHA — Case Update: ${caseId}`,
    html
  });
};

module.exports = { sendOTPEmail, sendCaseUpdateEmail };
