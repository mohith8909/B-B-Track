import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import helmet from "helmet";
import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  // Security headers
  app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
  }));

  // API Routes
  app.post("/api/send-deletion-code", async (req, res) => {
    const { campaignName, userEmail } = req.body;

    if (!campaignName || typeof campaignName !== 'string' || campaignName.length > 200) {
      return res.status(400).json({ success: false, error: 'Invalid campaign name' });
    }
    if (!userEmail || typeof userEmail !== 'string' || userEmail.length > 254) {
      return res.status(400).json({ success: false, error: 'Invalid email' });
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const resendKey = process.env.RESEND_API_KEY;

    if (!resendKey) {
      return res.json({ 
        success: true, 
        code,
        mocked: true,
        message: "Email sending simulated (RESEND_API_KEY missing)" 
      });
    }

    try {
      const resend = new Resend(resendKey);
      
      const { data, error } = await resend.emails.send({
        from: 'Brandtom & Brandter <onboarding@resend.dev>',
        to: ['mohith9363@gmail.com'], // Using verified testing email due to Resend sandbox restrictions
        subject: `[SECURITY] Authorization Code for Campaign Deletion: ${campaignName}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #1a1a1a; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 24px;">
            <div style="margin-bottom: 32px;">
              <span style="font-size: 10px; font-weight: 900; letter-spacing: 0.3em; color: #6366f1; text-transform: uppercase;">Security Protocol v4.2</span>
            </div>
            <h1 style="font-size: 24px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 16px;">Authorization Code Requested</h1>
            <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin-bottom: 32px;">
              A request has been made to permanently delete the following campaign: <br/>
              <strong style="color: #111827;">${campaignName}</strong>
            </p>
            <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 32px; text-align: center; margin-bottom: 32px;">
              <span style="font-size: 10px; font-weight: 800; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.2em; display: block; margin-bottom: 12px;">Verification Code</span>
              <span style="font-size: 48px; font-weight: 900; letter-spacing: 0.4em; color: #111827; font-family: monospace;">${code}</span>
            </div>
            <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">
              Requested by: ${userEmail}<br/>
              Timestamp: ${new Date().toUTCString()}
            </p>
            <hr style="border: 0; border-top: 1px solid #f3f4f6; margin: 32px 0;" />
            <p style="font-size: 11px; color: #9ca3af; text-align: center;">
              This is an automated security transmission. If you did not authorize this, please contact the IT Infrastructure team immediately.
            </p>
          </div>
        `
      });

      if (error) {
        console.error("[SERVER] Resend error:", error);
        return res.status(500).json({ success: false, error: error.message });
      }

      res.json({ success: true, code, message: "Verification code transmitted to Senior Operations." });
    } catch (err) {
      console.error("[SERVER] Unexpected error sending email:", err);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
