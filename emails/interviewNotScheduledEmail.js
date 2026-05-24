const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendInterviewNotScheduledMail = async ({ to, name }) => {
  await transporter.sendMail({
    to,
    subject: "Thank You for Applying – ST Academy",
    html: `
<!DOCTYPE html>
<html>
<body style="font-family:Arial; background:#f4f6f8; padding:20px;">
  <div style="max-width:600px; margin:auto; background:#fff; border-radius:12px;">
    
    <div style="background:#0B1C2D; padding:24px; color:#fff; text-align:center;">
      <h2>ST Academy</h2>
    </div>

    <div style="padding:30px;">
      <h3>Hi ${name},</h3>

      <p>
        Thank you for taking the time to appear for the ST Academy entrance exam.
      </p>

      <p>
        After careful review, we are unable to move forward with an interview
        at this time.
      </p>

      <p>
        Please don’t be discouraged — we truly appreciate your effort and
        encourage you to apply again in future batches.
      </p>

      <p style="margin-top:30px; font-size:14px; color:#64748b;">
        Wishing you success ahead,  
        <br/>ST Academy Team
      </p>
    </div>
  </div>
</body>
</html>
    `,
  });
};
