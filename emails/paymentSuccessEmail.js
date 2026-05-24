const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendPaymentSuccessMail = async ({ to, name, amount }) => {
  await transporter.sendMail({
    to,
    subject: "🎉 Payment Successful – ST Academy",
    html: `
<!DOCTYPE html>
<html>
<body style="font-family:Arial; background:#f4f6f8; padding:20px;">
  <div style="max-width:600px; margin:auto; background:#fff; border-radius:12px; overflow:hidden;">
    
    <div style="background:#0B1C2D; padding:24px; color:#fff; text-align:center;">
      <h2>ST Academy</h2>
      <p>A Startup Times Initiative</p>
    </div>

    <div style="padding:30px;">
      <h3>Hi ${name} 👋</h3>

      <p>
        Your <b>training fee payment</b> has been received successfully 🎉
      </p>

      <div style="background:#f1f5f9; padding:20px; border-radius:10px; text-align:center;">
        <h2 style="margin:0; color:#0B1C2D;">₹${amount}</h2>
        <p style="margin:5px 0 0;">Amount Paid</p>
      </div>

      <p style="margin-top:20px;">
        You are now officially enrolled for training.  
        Our team will contact you soon with the next steps.
      </p>

      <p style="margin-top:30px; font-size:14px; color:#64748b;">
        Best Regards,  
        <br/>ST Academy Team
      </p>
    </div>
  </div>
</body>
</html>
    `,
  });
};
