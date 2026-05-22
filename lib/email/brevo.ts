"use server";

const BREVO_API_KEY = process.env.BREVO_API_KEY || "";
const SENDER_EMAIL = "no-reply@desijobs.in";
const SENDER_NAME = "DesiJobs.in Notification";

interface EmailRecipient {
  email: string;
  name?: string;
}

/**
 * Base method to dispatch transactional emails via Brevo SMTP API using fetch.
 */
export async function sendBrevoEmail(params: {
  to: EmailRecipient[];
  subject: string;
  htmlContent: string;
}) {
  if (!BREVO_API_KEY) {
    console.warn("BREVO_API_KEY is not defined in the environment. Skipping email dispatch.");
    return { success: false, message: "Brevo key missing" };
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: { email: SENDER_EMAIL, name: SENDER_NAME },
        to: params.to,
        subject: params.subject,
        htmlContent: params.htmlContent,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Brevo API transaction failed:", errorText);
      return { success: false, message: errorText };
    }

    const data = await res.json();
    return { success: true, messageId: data.messageId };
  } catch (err: any) {
    console.error("Failed to send transactional email via Brevo:", err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Triggered to send auth OTP codes for passwordless logins.
 */
export async function sendOTPEmail(email: string, otp: string) {
  const subject = `Your DesiJobs OTP Code is ${otp} 🔑`;
  const htmlContent = `
    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #f0f0f0; border-radius: 12px; padding: 24px; color: #333;">
      <h2 style="color: #ea580c; font-weight: 800; font-family: sans-serif; margin-bottom: 8px;">DesiJobs.in</h2>
      <p style="font-size: 14px; color: #555; font-weight: 600;">Welcome! Here is your requested login OTP code.</p>
      
      <div style="background-color: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; margin: 24px 0; text-align: center;">
        <span style="font-size: 32px; font-weight: 900; letter-spacing: 4px; color: #b45309; font-family: monospace;">${otp}</span>
      </div>
      
      <p style="font-size: 11px; color: #888;">This OTP is valid for 10 minutes. If you did not request this, you can safely ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin-top: 24px;" />
      <p style="font-size: 10px; color: #aaa; text-align: center;">DesiJobs.in &bull; Free Local Jobs in India</p>
    </div>
  `;

  return sendBrevoEmail({
    to: [{ email }],
    subject,
    htmlContent,
  });
}

/**
 * Triggered when a Seeker successfully applies to a job.
 */
export async function sendApplicationAlert(
  employerEmail: string,
  employerName: string,
  jobTitle: string,
  candidateName: string,
  candidatePhone: string
) {
  const subject = `New Job Applicant for "${jobTitle}"! 👥`;
  const htmlContent = `
    <div style="font-family: sans-serif; max-width: 550px; margin: 0 auto; border: 1px solid #f0f0f0; border-radius: 12px; padding: 24px; color: #333;">
      <h2 style="color: #ea580c; font-weight: 800; margin-bottom: 4px;">DesiJobs Recruiter Alert</h2>
      <p style="font-size: 13px; color: #666;">Hello ${employerName},</p>
      <p style="font-size: 14px; line-height: 1.5;">A new candidate, <strong>${candidateName}</strong>, has applied for your vacant listing: <strong>${jobTitle}</strong>.</p>
      
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <h4 style="margin: 0 0 10px 0; font-size: 12px; color: #444; text-transform: uppercase;">Candidate Details</h4>
        <table style="font-size: 13px; width: 100%;">
          <tr>
            <td style="color: #777; width: 120px; padding-bottom: 6px;">Name:</td>
            <td style="font-weight: 600; padding-bottom: 6px;">${candidateName}</td>
          </tr>
          <tr>
            <td style="color: #777;">Phone/WhatsApp:</td>
            <td style="font-weight: 600;">${candidatePhone}</td>
          </tr>
        </table>
      </div>

      <p style="font-size: 13px;">Please log in to your Recruiter Dashboard to review the application and shortlist candidates.</p>
      
      <div style="margin: 24px 0; text-align: center;">
        <a href="https://desijobs.in/employer/dashboard" style="background-color: #ea580c; color: white; text-decoration: none; font-weight: bold; font-size: 12px; padding: 12px 24px; border-radius: 8px; display: inline-block;">Open Recruiter Dashboard</a>
      </div>

      <hr style="border: 0; border-top: 1px solid #eee; margin-top: 24px;" />
      <p style="font-size: 10px; color: #aaa; text-align: center;">DesiJobs.in &bull; Free Local Jobs in India</p>
    </div>
  `;

  return sendBrevoEmail({
    to: [{ email: employerEmail, name: employerName }],
    subject,
    htmlContent,
  });
}

/**
 * Triggered to alert employer about Scam Audit results.
 */
export async function sendJobStatusAlert(
  employerEmail: string,
  employerName: string,
  jobTitle: string,
  status: "approved" | "suspended" | "pending_review",
  reason?: string
) {
  const subject = status === "approved"
    ? `Your Job Ad "${jobTitle}" is Live! 📢`
    : `Important Update Regarding Your Job Listing "${jobTitle}" ⚠️`;

  let alertMessage = "";
  if (status === "approved") {
    alertMessage = `<p style="font-size: 14px; line-height: 1.5; color: #16a34a; font-weight: 600;">Good news! Your hiring ad has passed our manual verification checks and is now LIVE for candidates.</p>`;
  } else if (status === "suspended") {
    alertMessage = `
      <p style="font-size: 14px; line-height: 1.5; color: #dc2626; font-weight: 600;">Your hiring ad has been suspended due to security guidelines.</p>
      <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px; margin: 16px 0; font-size: 12px; color: #991b1b;">
        <strong>Suspension Reason:</strong> ${reason || "Failed security guidelines or reported by seekers."}
      </div>
      <p style="font-size: 12px; color: #666;">DesiJobs.in maintains a strict zero-tolerance policy for listings charging application processing fees, document fees, or requiring candidate payments.</p>
    `;
  } else {
    alertMessage = `
      <p style="font-size: 14px; line-height: 1.5; color: #d97706; font-weight: 600;">Your job listing is currently under standard manual scam check audits.</p>
      <p style="font-size: 12px; color: #666;">Our system detected potential scam keywords. A moderator is manually checking this listing. It will be verified and made live shortly if clean.</p>
    `;
  }

  const htmlContent = `
    <div style="font-family: sans-serif; max-width: 550px; margin: 0 auto; border: 1px solid #f0f0f0; border-radius: 12px; padding: 24px; color: #333;">
      <h2 style="color: #ea580c; font-weight: 800; margin-bottom: 4px;">DesiJobs Ad Moderator</h2>
      <p style="font-size: 13px; color: #666;">Hello ${employerName},</p>
      
      ${alertMessage}

      <div style="margin: 24px 0; text-align: center;">
        <a href="https://desijobs.in/employer/dashboard" style="background-color: #ea580c; color: white; text-decoration: none; font-weight: bold; font-size: 12px; padding: 12px 24px; border-radius: 8px; display: inline-block;">Open Dashboard</a>
      </div>

      <hr style="border: 0; border-top: 1px solid #eee; margin-top: 24px;" />
      <p style="font-size: 10px; color: #aaa; text-align: center;">DesiJobs.in &bull; Free Local Jobs in India</p>
    </div>
  `;

  return sendBrevoEmail({
    to: [{ email: employerEmail, name: employerName }],
    subject,
    htmlContent,
  });
}
