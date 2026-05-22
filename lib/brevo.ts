/**
 * Brevo (Sendinblue) Email Utility
 * Built to operate 100% within the free tier limits (300 emails/day)
 */

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export interface SendEmailOptions {
  to: { name?: string; email: string }[];
  subject: string;
  htmlContent: string;
}

export async function sendTransactionalEmail({ to, subject, htmlContent }: SendEmailOptions) {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    console.warn("BREVO_API_KEY is not set. Email blocked in development to save free tier limits.");
    return false;
  }

  try {
    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: {
          name: "DesiJobs.in",
          email: "hello@desijobs.in",
        },
        to,
        subject,
        htmlContent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Brevo API Error:", errorData);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send email via Brevo:", error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// FREE-TIER EMAIL TEMPLATES
// ---------------------------------------------------------------------------

export const sendWelcomeEmail = async (userEmail: string, userName: string, isEmployer: boolean) => {
  const role = isEmployer ? "Employer" : "Candidate";
  const content = `
    <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px;">
      <h2 style="color: #0d9488;">Welcome to DesiJobs.in! 🇮🇳</h2>
      <p>Hi ${userName},</p>
      <p>Thank you for joining as a ${role}. DesiJobs was built with a simple mission: <strong>Zero fees. No scams. Real jobs.</strong></p>
      <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; color: #166534; font-weight: bold;">
          Security Reminder: We will NEVER ask you for money, laptop fees, or registration charges.
        </p>
      </div>
      <p>Log in to your dashboard to get started.</p>
      <p>Best,<br>Murali Krishna Y & the DesiJobs Team</p>
    </div>
  `;

  return sendTransactionalEmail({
    to: [{ name: userName, email: userEmail }],
    subject: `Welcome to DesiJobs.in, ${userName}!`,
    htmlContent: content,
  });
};

export const sendDailyJobAlerts = async (userEmail: string, jobsHtml: string) => {
  const content = `
    <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0d9488;">Your Daily Job Matches</h2>
      <p>Here are the latest local verified jobs matching your profile:</p>
      ${jobsHtml}
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6b7280;">You are receiving this because you opted into daily alerts on DesiJobs.in. To unsubscribe, update your profile settings.</p>
    </div>
  `;

  return sendTransactionalEmail({
    to: [{ email: userEmail }],
    subject: `Your Local Job Matches for Today 🚀`,
    htmlContent: content,
  });
};
