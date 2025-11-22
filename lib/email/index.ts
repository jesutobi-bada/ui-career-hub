import nodemailer from "nodemailer"
import type { Transporter } from "nodemailer"

let transporter: Transporter | null = null

/**
 * Initialize Nodemailer transporter
 */
function getTransporter(): Transporter {
  if (transporter) {
    return transporter
  }

  const emailConfig = {
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: process.env.EMAIL_USER
      ? {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        }
      : undefined,
  }

  transporter = nodemailer.createTransport(emailConfig)

  return transporter
}

export interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
  from?: string
}

/**
 * Send an email using Nodemailer
 * @param options - Email options
 * @returns Promise that resolves when email is sent
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  const mailTransporter = getTransporter()

  const mailOptions = {
    from: options.from || process.env.EMAIL_FROM || "noreply@ui-career-hub.com",
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text || options.html.replace(/<[^>]*>/g, ""), // Strip HTML for text version
  }

  try {
    const info = await mailTransporter.sendMail(mailOptions)
    console.log("Email sent successfully:", info.messageId)
  } catch (error) {
    console.error("Error sending email:", error)
    throw error
  }
}

/**
 * Verify email configuration
 */
export async function verifyEmailConfig(): Promise<boolean> {
  try {
    const mailTransporter = getTransporter()
    await mailTransporter.verify()
    console.log("✅ Email configuration is valid")
    return true
  } catch (error) {
    console.error("❌ Email configuration error:", error)
    return false
  }
}

export { getTransporter }

