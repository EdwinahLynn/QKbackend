const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');

const DOCUMENT_TYPES = {
    'experience-certificate': 'Experience Certificate',
    'relieving-letter': 'Relieving Letter',
    'salary-slip': 'Salary Slip',
    'no-dues-certificate': 'No Dues Certificate'
};

const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const generatePDF = (type, data) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const chunks = [];
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const {
            employeeName, employeeId, designation, department,
            dateOfJoining, lastWorkingDate, salary, companyName,
            hrName, additionalNotes
        } = data;

        const company = companyName || 'Qybrenthak Inc.';
        const today = formatDate(new Date());
        const joiningDate = formatDate(dateOfJoining);
        const lastDate = formatDate(lastWorkingDate);

        const drawHeader = () => {
            doc.fontSize(22).fillColor('#1976d2').font('Helvetica-Bold').text(company, { align: 'center' });
            doc.fontSize(11).fillColor('#555').font('Helvetica').text('Human Resources Department', { align: 'center' });
            doc.moveDown(0.4);
            doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#1976d2').lineWidth(2).stroke();
            doc.moveDown(1);
            doc.fillColor('#333');
        };

        const drawFooter = () => {
            const footerY = doc.page.height - 60;
            doc.moveTo(50, footerY).lineTo(545, footerY).strokeColor('#ddd').lineWidth(1).stroke();
            doc.fontSize(9).fillColor('#aaa')
                .text(`This is an official document issued by ${company}. — Confidential`, 50, footerY + 10, { align: 'center', width: 495 });
        };

        switch (type) {
            case 'experience-certificate': {
                drawHeader();
                doc.fontSize(15).fillColor('#1976d2').font('Helvetica-Bold').text('EXPERIENCE CERTIFICATE', { align: 'center' });
                doc.moveDown(0.3);
                doc.fontSize(11).fillColor('#777').font('Helvetica').text('TO WHOM IT MAY CONCERN', { align: 'center' });
                doc.moveDown(1.5);
                doc.fontSize(11).fillColor('#333').text(`Date: ${today}`, { align: 'right' });
                doc.moveDown(1);
                doc.text(
                    `This is to certify that ${employeeName} (Employee ID: ${employeeId}) was a valued employee of ${company}, serving as ${designation} in the ${department} Department.`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(1);
                doc.text(`The period of employment was from ${joiningDate} to ${lastDate}.`, { align: 'justify', lineGap: 5 });
                doc.moveDown(1);
                doc.text(
                    `During the tenure, ${employeeName} demonstrated excellent professional skills, dedication, and a strong commitment to their responsibilities. Their performance and conduct were consistently found to be satisfactory.`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(1);
                doc.text(`We wish ${employeeName} all the best in their future endeavors.`, { align: 'justify', lineGap: 5 });
                if (additionalNotes) {
                    doc.moveDown(1);
                    doc.fontSize(10).fillColor('#555').text(`Note: ${additionalNotes}`, { align: 'justify', lineGap: 4 });
                }
                doc.moveDown(3);
                doc.fontSize(11).fillColor('#333').text('Authorized Signatory:');
                doc.moveDown(2);
                doc.font('Helvetica-Bold').text(hrName || 'HR Manager');
                doc.font('Helvetica').text('Human Resources').text(company);
                drawFooter();
                break;
            }

            case 'relieving-letter': {
                drawHeader();
                doc.fontSize(15).fillColor('#1976d2').font('Helvetica-Bold').text('RELIEVING LETTER', { align: 'center' });
                doc.moveDown(1.5);
                doc.fontSize(11).fillColor('#333').font('Helvetica').text(`Date: ${today}`, { align: 'right' });
                doc.moveDown(0.5);
                doc.text('To,');
                doc.font('Helvetica-Bold').text(employeeName);
                doc.font('Helvetica').text(designation).text(department);
                doc.moveDown(1);
                doc.text(`Dear ${employeeName},`, { lineGap: 4 });
                doc.moveDown(1);
                doc.text(
                    `This letter confirms that your resignation from the position of ${designation} in the ${department} Department at ${company} has been duly accepted.`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(1);
                doc.text(
                    `Your last working date with the organization was ${lastDate}. You are hereby relieved from all your duties and responsibilities effective from that date.`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(1);
                doc.text(
                    `We confirm that ${employeeName} has been cleared of all dues and has returned all company assets, documents, and access credentials. There are no pending financial or administrative obligations.`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(1);
                doc.text(
                    `We thank you for your contributions during your tenure and wish you all the very best in your future endeavors.`,
                    { align: 'justify', lineGap: 5 }
                );
                if (additionalNotes) {
                    doc.moveDown(1);
                    doc.fontSize(10).fillColor('#555').text(`Note: ${additionalNotes}`, { align: 'justify', lineGap: 4 });
                }
                doc.moveDown(3);
                doc.fontSize(11).fillColor('#333').text('Yours sincerely,');
                doc.moveDown(2);
                doc.font('Helvetica-Bold').text(hrName || 'HR Manager');
                doc.font('Helvetica').text('Human Resources').text(company);
                drawFooter();
                break;
            }

            case 'salary-slip': {
                drawHeader();
                doc.fontSize(15).fillColor('#1976d2').font('Helvetica-Bold').text('SALARY SLIP', { align: 'center' });
                const periodDate = lastWorkingDate ? new Date(lastWorkingDate) : new Date();
                const period = periodDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
                doc.fontSize(11).fillColor('#555').font('Helvetica').text(`Period: ${period}`, { align: 'center' });
                doc.moveDown(1.5);

                // Employee details header
                let ty = doc.y;
                doc.rect(50, ty, 495, 22).fill('#1976d2');
                doc.fontSize(11).fillColor('white').font('Helvetica-Bold').text('Employee Details', 55, ty + 5);
                ty += 22;

                const detailRows = [
                    ['Employee Name', employeeName, 'Employee ID', employeeId],
                    ['Designation', designation, 'Department', department],
                    ['Date of Joining', joiningDate, '', ''],
                ];
                detailRows.forEach((row, i) => {
                    const bg = i % 2 === 0 ? '#f5f5f5' : 'white';
                    doc.rect(50, ty, 495, 20).fill(bg);
                    doc.fontSize(10).fillColor('#555').font('Helvetica-Bold')
                        .text(row[0], 55, ty + 5).text(row[2], 330, ty + 5);
                    doc.fillColor('#333').font('Helvetica')
                        .text(row[1], 185, ty + 5).text(row[3], 440, ty + 5);
                    ty += 20;
                });

                ty += 16;

                // Salary calculation
                const monthlySalary = Number(salary) || 0;
                const basic = Math.round(monthlySalary * 0.40);
                const hra = Math.round(monthlySalary * 0.20);
                const transport = Math.round(monthlySalary * 0.10);
                const medical = Math.round(monthlySalary * 0.05);
                const otherAllowance = monthlySalary - basic - hra - transport - medical;
                const pf = Math.round(basic * 0.12);
                const tax = Math.round(monthlySalary * 0.05);
                const totalDeductions = pf + tax;
                const netPay = monthlySalary - totalDeductions;

                const c1 = 50, c2 = 240, c3 = 340, c4 = 450;

                // Table header
                doc.rect(c1, ty, 495, 22).fill('#1976d2');
                doc.fontSize(11).fillColor('white').font('Helvetica-Bold')
                    .text('Earnings', c1 + 5, ty + 6)
                    .text('Amount', c2 + 5, ty + 6)
                    .text('Deductions', c3 + 5, ty + 6)
                    .text('Amount', c4 + 5, ty + 6);
                ty += 22;

                const earningsRows = [
                    ['Basic Salary', basic],
                    ['House Rent Allowance', hra],
                    ['Transport Allowance', transport],
                    ['Medical Allowance', medical],
                    ['Other Allowances', otherAllowance],
                ];
                const deductionRows = [
                    ['Provident Fund', pf],
                    ['Income Tax (TDS)', tax],
                ];

                const maxRows = Math.max(earningsRows.length, deductionRows.length);
                for (let i = 0; i < maxRows; i++) {
                    const bg = i % 2 === 0 ? '#f9f9f9' : 'white';
                    doc.rect(c1, ty, 495, 20).fill(bg);
                    doc.fontSize(10).fillColor('#333').font('Helvetica');
                    if (earningsRows[i]) {
                        doc.text(earningsRows[i][0], c1 + 5, ty + 5)
                            .text(`Rs. ${earningsRows[i][1].toLocaleString()}`, c2 + 5, ty + 5);
                    }
                    if (deductionRows[i]) {
                        doc.text(deductionRows[i][0], c3 + 5, ty + 5)
                            .text(`Rs. ${deductionRows[i][1].toLocaleString()}`, c4 + 5, ty + 5);
                    }
                    ty += 20;
                }

                // Totals row
                doc.rect(c1, ty, 495, 22).fill('#e3f2fd');
                doc.fontSize(10).fillColor('#1976d2').font('Helvetica-Bold')
                    .text('Gross Earnings', c1 + 5, ty + 6)
                    .text(`Rs. ${monthlySalary.toLocaleString()}`, c2 + 5, ty + 6)
                    .text('Total Deductions', c3 + 5, ty + 6)
                    .text(`Rs. ${totalDeductions.toLocaleString()}`, c4 + 5, ty + 6);
                ty += 30;

                // Net pay
                doc.rect(c1, ty, 495, 28).fill('#1976d2');
                doc.fontSize(13).fillColor('white').font('Helvetica-Bold')
                    .text(`Net Pay: Rs. ${netPay.toLocaleString()}`, c1 + 5, ty + 8, { align: 'center', width: 490 });

                doc.moveDown(5);
                doc.fontSize(9).fillColor('#999').font('Helvetica')
                    .text('This is a system-generated salary slip and does not require a physical signature.', { align: 'center' });
                drawFooter();
                break;
            }

            case 'no-dues-certificate': {
                drawHeader();
                doc.fontSize(15).fillColor('#1976d2').font('Helvetica-Bold').text('NO DUES CERTIFICATE', { align: 'center' });
                doc.moveDown(1.5);
                doc.fontSize(11).fillColor('#333').font('Helvetica').text(`Date: ${today}`, { align: 'right' });
                doc.moveDown(1);
                doc.fontSize(11).fillColor('#555').text('TO WHOM IT MAY CONCERN', { align: 'center' });
                doc.moveDown(1);
                doc.fillColor('#333').text(
                    `This is to certify that ${employeeName} (Employee ID: ${employeeId}), who served as ${designation} in the ${department} Department at ${company}, was relieved from services effective ${lastDate}.`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(1);
                doc.text(
                    `After due verification from all concerned departments, it is hereby confirmed that the above-mentioned employee has no outstanding dues against their name. The following departmental clearances have been obtained:`,
                    { align: 'justify', lineGap: 5 }
                );
                doc.moveDown(0.8);

                const clearances = [
                    'Finance Department — No pending salary, advances, or loan dues',
                    'IT Department — All hardware, software, and digital assets returned',
                    'Administration — All company property including access cards returned',
                    'HR Department — Full and final settlement processed',
                    'Projects / Operations — All ongoing work properly handed over',
                ];
                clearances.forEach((item) => {
                    doc.moveDown(0.4);
                    doc.fontSize(10).fillColor('#333').text(`  \u2713  ${item}`, { lineGap: 3 });
                });

                doc.moveDown(1);
                doc.fontSize(11).fillColor('#333').text(
                    `This certificate is issued upon the request of the employee for employment and reference purposes.`,
                    { align: 'justify', lineGap: 5 }
                );
                if (additionalNotes) {
                    doc.moveDown(1);
                    doc.fontSize(10).fillColor('#555').text(`Note: ${additionalNotes}`, { align: 'justify', lineGap: 4 });
                }
                doc.moveDown(3);
                doc.fontSize(11).fillColor('#333').text('Authorized Signatory:');
                doc.moveDown(2);
                doc.font('Helvetica-Bold').text(hrName || 'HR Manager');
                doc.font('Helvetica').text('Human Resources').text(company);
                drawFooter();
                break;
            }

            default:
                doc.end();
                return;
        }

        doc.end();
    });
};

const previewDocument = async (req, res) => {
    const { type, data } = req.body;
    if (!DOCUMENT_TYPES[type]) {
        res.status(400);
        throw new Error('Invalid document type');
    }
    const pdfBuffer = await generatePDF(type, data);
    res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${DOCUMENT_TYPES[type]}.pdf"`,
        'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
};

const sendDocuments = async (req, res) => {
    const { data, documentTypes } = req.body;
    if (!data || !documentTypes || documentTypes.length === 0) {
        res.status(400);
        throw new Error('Employee data and at least one document type are required');
    }
    if (!data.employeeEmail) {
        res.status(400);
        throw new Error('Employee email is required');
    }

    const attachments = await Promise.all(
        documentTypes.map(async (type) => {
            const pdfBuffer = await generatePDF(type, data);
            return {
                filename: `${DOCUMENT_TYPES[type]}.pdf`,
                content: pdfBuffer,
                contentType: 'application/pdf',
            };
        })
    );

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const company = data.companyName || 'Qybrenthak Inc.';

    await transporter.sendMail({
        from: `"${company} HR" <${process.env.EMAIL_FROM}>`,
        to: data.employeeEmail,
        subject: `HR Documents – ${data.employeeName} | ${company}`,
        html: `
<div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 8px;">
  <div style="text-align: center; border-bottom: 2px solid #1976d2; padding-bottom: 16px; margin-bottom: 24px;">
    <h2 style="color: #1976d2; margin: 0;">${company}</h2>
    <p style="color: #777; margin: 4px 0 0; font-size: 13px;">Human Resources Department</p>
  </div>
  <p style="font-size: 14px; color: #333;">Dear <strong>${data.employeeName}</strong>,</p>
  <p style="font-size: 14px; color: #333;">Please find attached the following HR documents issued for your reference:</p>
  <ul style="font-size: 14px; color: #333; line-height: 1.8;">
    ${documentTypes.map(t => `<li>${DOCUMENT_TYPES[t]}</li>`).join('')}
  </ul>
  <p style="font-size: 14px; color: #333;">If you have any questions or notice any discrepancy, please contact the HR department promptly.</p>
  <div style="margin-top: 32px; font-size: 14px; color: #333;">
    <p style="margin: 4px 0;">Regards,</p>
    <p style="margin: 4px 0;"><strong>${data.hrName || 'HR Manager'}</strong></p>
    <p style="margin: 4px 0; color: #555;">Human Resources — ${company}</p>
  </div>
  <div style="margin-top: 28px; padding-top: 12px; border-top: 1px solid #eee; font-size: 11px; color: #aaa; text-align: center;">
    This is an official communication from ${company}. Confidential.
  </div>
</div>`,
        attachments,
    });

    res.json({ message: `Documents sent successfully to ${data.employeeEmail}` });
};

module.exports = { previewDocument, sendDocuments };
