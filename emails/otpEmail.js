module.exports = ({ name, otp }) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Password Reset OTP</title>
</head>
<body style="margin:0; padding:0; background:#f4f6f8; font-family:Arial, sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:30px 15px;">
        
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <tr>
            <td style="background:#0B1C2D; padding:24px; text-align:center;">
              <h1 style="color:#ffffff; margin:0;">
                🔐 Password Reset
              </h1>
              <p style="color:#cfe6ff; margin-top:8px;">
                ST Academy
              </p>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:30px;">
              <h2 style="color:#0B1C2D;">Hello ${name || "Candidate"},</h2>

              <p style="font-size:15px; color:#444;">
                We received a request to reset your password.
              </p>

              <p style="font-size:15px; color:#444;">
                Please use the OTP below to reset your password:
              </p>

              <!-- OTP BOX -->
              <div style="
                margin:30px auto;
                background:#f0f7ff;
                border:2px dashed #0B1C2D;
                border-radius:12px;
                padding:20px;
                text-align:center;
                font-size:32px;
                letter-spacing:8px;
                font-weight:bold;
                color:#0B1C2D;
              ">
                ${otp}
              </div>

              <p style="font-size:14px; color:#555;">
                ⏱ This OTP is valid for <b>10 minutes</b>.
              </p>

              <p style="font-size:14px; color:#555;">
                If you did not request this, you can safely ignore this email.
              </p>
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
