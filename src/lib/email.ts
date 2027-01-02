import nodemailer from "nodemailer";

export async function sendLoginMagicLink(email: string, url: string): Promise<void> {
  const user = process.env.GMAIL_SMTP_USER;
  const appPassword = process.env.GMAIL_SMTP_APP_PASSWORD;

  if (!user) {
    throw new Error("GMAIL_SMTP_USER must be configured to send login links.");
  }
  if (!appPassword) {
    throw new Error("GMAIL_SMTP_APP_PASSWORD must be configured to send login links.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: appPassword.replace(/\s/g, "") },
  });

  await transporter.sendMail({
    from: { name: "Psikara", address: user },
    to: email,
    subject: "Tautan masuk Psikara",
    text: `Klik tautan ini untuk masuk ke Psikara. Tautan berlaku selama 5 menit dan hanya bisa digunakan sekali:\n\n${url}\n\nJika kamu tidak meminta tautan ini, abaikan email ini.`,
  });
}
