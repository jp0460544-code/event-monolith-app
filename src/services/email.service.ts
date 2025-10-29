import nodemailer from "nodemailer";

export async function makeTransporter() {
  // If ETHEREAL credentials exist in env, use them; otherwise programmatically create a test account.
  const user = process.env.ETHEREAL_USER;
  const pass = process.env.ETHEREAL_PASS;

  if (user && pass) {
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: { user, pass }
    });
  }

  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    auth: { user: testAccount.user, pass: testAccount.pass }
  });
}

export async function sendWelcomeEmail(to: string) {
  const transporter = await makeTransporter();
  const info = await transporter.sendMail({
    from: '"Event App" <no-reply@example.com>',
    to,
    subject: "Welcome to Event App",
    text: `Welcome! Your account was created.`,
    html: `<p>Welcome! Your account was created.</p>`
  });

  // Preview URL for Ethereal
  return nodemailer.getTestMessageUrl(info);
}
