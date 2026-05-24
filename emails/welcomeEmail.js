module.exports = ({ name, email, phone, password }) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Welcome to ST Academy</title>
</head>
<body style="margin:0; padding:0; background:#f4f6f8; font-family:Arial, sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:30px 15px;">
        
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <tr>
            <td style="background:#0B1C2D; padding:24px; text-align:center;">
              <h1 style="color:#ffffff; margin:0; font-size:26px;">
                🎉 Welcome to ST Academy
              </h1>
              <p style="color:#cfe6ff; margin-top:8px;">
                A Startup Times Initiative
              </p>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:30px;">
              <h2 style="color:#0B1C2D;">Hi ${name},</h2>

              <p style="font-size:15px; color:#444;">
                Congratulations! 🎯  
                Your application for <b>ST Academy – Sales Training Program</b> has been successfully submitted.
              </p>

              <p style="font-size:15px; color:#444;">
                You are now officially part of our selection process.
              </p>

              <!-- LOGIN BOX -->
              <div style="background:#f0f7ff; border-radius:10px; padding:20px; margin:25px 0;">
                <h3 style="margin-top:0; color:#0B1C2D;">Your Login Details</h3>

                <p style="margin:8px 0;"><b>Email:</b> ${email}</p>
                <p style="margin:8px 0;"><b>Phone:</b> ${phone}</p>
                <p style="margin:8px 0;"><b>Password:</b> ${password}</p>
              </div>

              <p style="font-size:15px; color:#444;">
                👉 Use these credentials to log in and appear for the entrance exam.
              </p>

              <p style="font-size:15px; color:#444;">
                Please keep this email safe for future reference.
              </p>

              <!-- CTA -->
              <div style="text-align:center; margin-top:30px;">
                <a href="#" style="
                  background:#0B1C2D;
                  color:#ffffff;
                  text-decoration:none;
                  padding:14px 30px;
                  border-radius:30px;
                  font-weight:bold;
                  display:inline-block;
                ">
                  Go to Dashboard
                </a>
              </div>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#f4f6f8; padding:20px; text-align:center;">
              <p style="font-size:13px; color:#666; margin:0;">
                © ${new Date().getFullYear()} ST Academy · Startup Times
              </p>
              <p style="font-size:12px; color:#999; margin-top:6px;">
                This is an automated email. Please do not reply.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;
};
