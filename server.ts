import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Strict input schema matching firebase-blueprint.json Enquiry entity
const EnquiryNotificationSchema = z.object({
  enquiryId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30).regex(/^[0-9+()\-\s]{7,30}$/),
  email: z.string().trim().email().min(5).max(160),
  subject: z.string().trim().min(2).max(160),
  enquiryType: z.enum([
    'Buying Land',
    'Selling Land',
    'Buying Property',
    'Selling Property',
    'Property Management',
    'Project Management',
    'General Enquiry',
  ]),
  preferredLocation: z.string().trim().max(120).default(''),
  budget: z.string().trim().max(80).default(''),
  message: z.string().trim().min(10).max(3000),
  propertyRef: z.string().trim().max(160).default(''),
});

// Simple in-memory rate limiter per IP (max 8 notification requests / 10 minutes)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 8;
  const entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getEmailConfig() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = Number(process.env.SMTP_PORT || '465');
  const secure = process.env.SMTP_SECURE !== 'false';
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const to = process.env.NOTIFICATION_TO_EMAIL?.trim() || 'frankaboagye8777@gmail.com';
  const from = process.env.SMTP_FROM_EMAIL?.trim() || user || 'no-reply@abresources.local';
  const configured = Boolean(host && user && pass);
  return { host, port, secure, user, pass, to, from, configured };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const emailCfg = getEmailConfig();
    res.json({
      ok: true,
      emailNotificationsConfigured: emailCfg.configured,
    });
  });

  app.post('/api/notify-enquiry', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many enquiry requests. Please try again in a few minutes.',
      });
      return;
    }

    const parsed = EnquiryNotificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Invalid enquiry payload.',
      });
      return;
    }

    const data = parsed.data;
    const emailCfg = getEmailConfig();

    if (!emailCfg.configured) {
      // Honest response: saved in Firestore by client, SMTP secret not yet configured.
      res.status(200).json({
        ok: true,
        emailSent: false,
        emailConfigured: false,
        message: 'Enquiry saved. Email notifications require SMTP configuration in server environment variables.',
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: emailCfg.host,
        port: emailCfg.port,
        secure: emailCfg.secure,
        auth: {
          user: emailCfg.user,
          pass: emailCfg.pass,
        },
      });

      const safeText = [
        `New Website Enquiry — AB RESOURCES`,
        `Reference ID: ${data.enquiryId}`,
        `Type: ${data.enquiryType}`,
        `Name: ${data.fullName}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email}`,
        `Preferred Location: ${data.preferredLocation || 'Not specified'}`,
        `Budget: ${data.budget || 'Not specified'}`,
        data.propertyRef ? `Property Reference: ${data.propertyRef}` : '',
        `Subject: ${data.subject}`,
        '',
        'Message:',
        data.message,
      ]
        .filter(Boolean)
        .join('\n');

      const safeHtml = `
        <div style="font-family: Arial, sans-serif; color: #061B55; max-width: 620px; margin: 0 auto; border: 1px solid #E2E8F0;">
          <div style="background: #061B55; color: #FFFFFF; padding: 20px 24px; border-bottom: 4px solid #F5B900;">
            <h2 style="margin: 0; font-size: 18px;">New Customer Enquiry — AB RESOURCES</h2>
            <p style="margin: 4px 0 0; font-size: 13px; color: #CBD5E1;">${escapeHtml(data.enquiryType)} · Ref ${escapeHtml(data.enquiryId)}</p>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 6px 0; color: #475569; width: 160px;">Full Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(data.fullName)}</td></tr>
              <tr><td style="padding: 6px 0; color: #475569;">Phone</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(data.phone)}</td></tr>
              <tr><td style="padding: 6px 0; color: #475569;">Email</td><td style="padding: 6px 0;">${escapeHtml(data.email)}</td></tr>
              <tr><td style="padding: 6px 0; color: #475569;">Subject</td><td style="padding: 6px 0;">${escapeHtml(data.subject)}</td></tr>
              <tr><td style="padding: 6px 0; color: #475569;">Preferred Location</td><td style="padding: 6px 0;">${escapeHtml(data.preferredLocation || 'Not specified')}</td></tr>
              <tr><td style="padding: 6px 0; color: #475569;">Budget</td><td style="padding: 6px 0;">${escapeHtml(data.budget || 'Not specified')}</td></tr>
              ${data.propertyRef ? `<tr><td style="padding: 6px 0; color: #475569;">Property Reference</td><td style="padding: 6px 0;">${escapeHtml(data.propertyRef)}</td></tr>` : ''}
            </table>
            <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #E2E8F0;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748B;">Message</p>
              <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(data.message)}</p>
            </div>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from: `"AB RESOURCES Website" <${emailCfg.from}>`,
        to: emailCfg.to,
        replyTo: data.email,
        subject: `[AB RESOURCES Enquiry] ${data.enquiryType}: ${data.subject}`,
        text: safeText,
        html: safeHtml,
      });

      res.status(200).json({
        ok: true,
        emailSent: true,
        emailConfigured: true,
      });
    } catch (error) {
      console.error('Email notification dispatch failed:', error instanceof Error ? error.message : 'Unknown error');
      res.status(200).json({
        ok: true,
        emailSent: false,
        emailConfigured: true,
        message: 'Enquiry saved in the database, but the email notification could not be dispatched.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AB RESOURCES server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
