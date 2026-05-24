const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendExamSubmitMail = async ({ to, name, applicationId, batchName }) => {
  await transporter.sendMail({
    to,
    subject: "✅ Exam Submitted Successfully – ST Academy",
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Exam Submitted</title>
</head>
<body style="margin:0; padding:0; background:#f4f6f8; font-family:Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08);">
          
          <tr>
            <td style="background:#0B1C2D; padding:24px; text-align:center;">
              <h1 style="color:#ffffff; margin:0;">ST Academy</h1>
              <p style="color:#cbd5e1; margin:6px 0 0;">A Startup Times Initiative</p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px;">
              <h2 style="color:#0B1C2D;">Hi ${name} 👋</h2>

              <p style="color:#334155; font-size:16px;">
                You have successfully submitted your <b>${batchName}</b> entrance exam.
              </p>

              <div style="margin:24px 0; padding:20px; background:#f1f5f9; border-radius:10px; text-align:center;">
                <p style="margin:0; font-size:14px;">Your Application ID</p>
                <p style="margin:10px 0 0; font-size:22px; font-weight:bold;">
                  ${applicationId}
                </p>
              </div>

              <p style="color:#334155;">
                Keep this Application ID safe. You will need it to check your result.
              </p>
            </td>
          </tr>

          <tr>
            <td style="background:#f8fafc; padding:20px; text-align:center;">
              <p style="font-size:12px; color:#94a3b8;">
                © ${new Date().getFullYear()} ST Academy
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `,
  });
};

module.exports = { sendExamSubmitMail };
