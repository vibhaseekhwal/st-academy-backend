const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendInterviewScheduledMail = async ({
  to,
  name,
  date,
  time,
  link,
}) => {
  await transporter.sendMail({
    to,
    subject: "🎯 Interview Scheduled – ST Academy",
    html: `
<!DOCTYPE html>
<html>
<body style="font-family:Arial; background:#f4f6f8; padding:20px;">
  <div style="max-width:600px; margin:auto; background:#fff; border-radius:12px; overflow:hidden;">
    
    <div style="background:#0B1C2D; padding:24px; color:#fff; text-align:center;">
      <h2>ST Academy Interview</h2>
      <p>A Startup Times Initiative</p>
    </div>

    <div style="padding:30px;">
      <h3>Hi ${name} 👋</h3>

      <p>
        Congratulations 🎉  
        You have been shortlisted for the <b>Interview Round</b>.
      </p>

      <div style="background:#f1f5f9; padding:20px; border-radius:10px;">
        <p><b>Date:</b> ${new Date(date).toDateString()}</p>
        <p><b>Time:</b> ${time}</p>
      </div>

      <div style="margin:30px 0; text-align:center;">
        <a href="${link}" style="
          background:#0B1C2D;
          color:#fff;
          padding:14px 30px;
          border-radius:30px;
          text-decoration:none;
          font-weight:bold;
        ">
          Join Interview
        </a>
      </div>

      <p>
        Please be on time and ensure a stable internet connection.
      </p>

      <p style="margin-top:30px; font-size:14px; color:#64748b;">
        Best of luck!  
        <br/>ST Academy Team
      </p>
    </div>
  </div>
</body>
</html>
    `,
  });
};
