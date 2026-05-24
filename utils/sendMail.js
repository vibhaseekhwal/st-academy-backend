const transporter = require("../config/mail");

module.exports = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: `"ST Academy" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  });
};
