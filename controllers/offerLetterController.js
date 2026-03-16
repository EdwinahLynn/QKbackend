const nodemailer = require('nodemailer');
const Employee = require('../models/Employee');

const generateOfferLetterHTML = (emp) => {
    const joiningDate = emp.joiningDate
        ? new Date(emp.joiningDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; }
    .container { max-width: 700px; margin: 40px auto; padding: 40px; border: 1px solid #ddd; border-radius: 8px; }
    .header { text-align: center; border-bottom: 2px solid #1976d2; padding-bottom: 20px; margin-bottom: 30px; }
    .header h1 { color: #1976d2; margin: 0; font-size: 26px; }
    .header p { margin: 4px 0 0; color: #555; font-size: 13px; }
    .date { text-align: right; color: #555; margin-bottom: 24px; font-size: 14px; }
    h2 { color: #1976d2; font-size: 18px; margin-bottom: 4px; }
    .details-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .details-table td { padding: 10px 14px; border: 1px solid #e0e0e0; font-size: 14px; }
    .details-table td:first-child { background: #f5f5f5; font-weight: bold; width: 40%; }
    .body-text { font-size: 14px; line-height: 1.8; color: #444; }
    .footer { margin-top: 40px; font-size: 13px; color: #888; border-top: 1px solid #eee; padding-top: 16px; text-align: center; }
    .signature { margin-top: 40px; }
    .signature p { margin: 4px 0; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Qybrenthak Inc.</h1>
      <p>Human Resources Department</p>
    </div>

    <div class="date">Date: ${today}</div>

    <p class="body-text">Dear <strong>${emp.name}</strong>,</p>

    <p class="body-text">
      We are pleased to extend this offer of employment to you at <strong>Qybrenthak Inc.</strong>
      After careful consideration, we are confident that your skills and experience make you an excellent
      addition to our team. We look forward to working with you.
    </p>

    <h2>Offer Details</h2>
    <table class="details-table">
      <tr><td>Full Name</td><td>${emp.name}</td></tr>
      <tr><td>Email Address</td><td>${emp.email}</td></tr>
      <tr><td>Phone</td><td>${emp.phone}</td></tr>
      <tr><td>Department</td><td>${emp.department}</td></tr>
      <tr><td>Designation</td><td>${emp.designation}</td></tr>
      <tr><td>Annual Salary</td><td>$${emp.salary.toLocaleString()}</td></tr>
      <tr><td>Date of Joining</td><td>${joiningDate}</td></tr>
      <tr><td>Employment Status</td><td>${emp.status}</td></tr>
    </table>

    <p class="body-text">
      This offer is contingent upon the successful completion of background verification and submission
      of required documents. Please confirm your acceptance of this offer by replying to this email
      within <strong>5 business days</strong>.
    </p>

    <p class="body-text">
      We are excited to have you join us and look forward to your contributions. Should you have any
      questions, please do not hesitate to reach out to the HR department.
    </p>

    <div class="signature">
      <p>Warm regards,</p>
      <br />
      <p><strong>Human Resources</strong></p>
      <p>Qybrenthak Inc.</p>
      <p>${process.env.EMAIL_FROM}</p>
    </div>

    <div class="footer">
      This is an official offer letter issued by Qybrenthak Inc. &mdash; Confidential
    </div>
  </div>
</body>
</html>
`;
};

const sendOfferLetter = async (req, res) => {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
        res.status(404);
        throw new Error('Employee not found');
    }

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const html = generateOfferLetterHTML(employee);

    await transporter.sendMail({
        from: `"Qybrenthak HR" <${process.env.EMAIL_FROM}>`,
        to: employee.email,
        subject: `Offer Letter – ${employee.designation} at Qybrenthak Inc.`,
        html
    });

    res.json({ message: `Offer letter sent to ${employee.email}` });
};

module.exports = { sendOfferLetter };
