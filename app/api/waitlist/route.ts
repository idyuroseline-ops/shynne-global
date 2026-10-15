import { NextResponse } from "next/server";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, whatsapp, area, concern, age, location, feature, referralCode } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const fromAddress = process.env.RESEND_FROM_EMAIL || "SHYNNE <onboarding@resend.dev>";
    const adminNotify = process.env.NOTIFICATION_EMAIL || "rossieityokumbul@gmail.com";
    const ref = referralCode || `SHYNNE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    if (resend) {
      // 1. Send confirmation email to user
      await resend.emails.send({
        from: fromAddress,
        to: email,
        subject: "You're on the SHYNNE Waitlist! ✧",
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 36px 24px; color: #17221C; background: #F9F7F2; border-radius: 16px;">
            <p style="font-size: 13px; font-weight: 700; color: #C68B59; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 12px;">SHYNNE SKINTECH</p>
            <h1 style="font-size: 26px; color: #17221C; margin: 0 0 16px; font-weight: 800;">Welcome to the future of African skincare, ${name ? name : "friend"}.</h1>
            <p style="font-size: 15px; line-height: 1.6; color: #5A6860; margin: 0 0 24px;">You have secured early access to SHYNNE — the personalized skincare intelligence companion built specifically for African skin phenotypes and climate zones.</p>
            
            <div style="background: #FFFFFF; border-radius: 12px; padding: 24px; margin: 24px 0; border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 4px 12px rgba(23,34,28,0.04);">
              <p style="font-size: 11px; color: #8A968F; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 8px; font-weight: 700;">Your Early Access Referral Code</p>
              <p style="font-size: 24px; font-weight: 800; font-family: monospace; color: #273B31; letter-spacing: 0.05em; margin: 0 0 10px;">${ref}</p>
              <p style="font-size: 13px; color: #5A6860; margin: 0;">Share this code with friends or your community. 3 referrals unlocks 1 month of free continuous skin health scans.</p>
            </div>

            <div style="margin: 28px 0;">
              <p style="font-size: 14px; color: #17221C; margin: 0 0 8px; font-weight: 600;">Join the Founding Community</p>
              <p style="font-size: 14px; color: #5A6860; margin: 0 0 16px;">Connect with other early members in our private WhatsApp circle:</p>
              <a href="https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf" style="display: inline-block; background: #273B31; color: #FFFFFF; padding: 12px 24px; border-radius: 9999px; font-size: 14px; font-weight: 600; text-decoration: none;">Join WhatsApp Insider Group →</a>
            </div>

            <hr style="border: none; border-top: 1px solid rgba(0,0,0,0.08); margin: 32px 0 16px;" />
            <p style="font-size: 12px; color: #8A968F; line-height: 1.5; margin: 0;">Made for your skin. Made for your melanin. Made for your climate.<br />© 2026 SHYNNE. All rights reserved.</p>
          </div>
        `,
      });

      // 2. Alert Admin
      await resend.emails.send({
        from: fromAddress,
        to: adminNotify,
        subject: `New Waitlist Lead: ${name || "Anonymous"} (${email})`,
        html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h2>New SHYNNE Waitlist Signup</h2>
            <p><strong>Name:</strong> ${name || "N/A"}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Age:</strong> ${age || "N/A"}</p>
            <p><strong>Location:</strong> ${location || area || "N/A"}</p>
            <p><strong>Feature Anticipated:</strong> ${feature || concern || "N/A"}</p>
            <p><strong>WhatsApp:</strong> ${whatsapp || "N/A"}</p>
            <p><strong>Referral Code:</strong> ${ref}</p>
            <p><strong>Submitted At:</strong> ${new Date().toISOString()}</p>
          </div>
        `,
      });
    } else {
      console.log(`[WAITLIST_SIMULATION] Saved lead: ${email} (${name || "no name"})`);
    }

    // Forward lead data to Google Sheets
    const sheetsWebhookUrl =
      process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
      "https://script.google.com/macros/s/AKfycbwhvrWFOeGI0KcfR1GxOJe1g0xun5t73aFsWxW5axhkgdnoAmr4sWdPacNcBpIZdAEu/exec";

    try {
      await fetch(sheetsWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || "",
          email,
          age: age || "",
          location: location || area || "",
          feature: feature || concern || "",
          source: body.source || "Community WhatsApp Form",
        }),
      });
    } catch (sheetErr) {
      console.error("[GOOGLE_SHEETS_WEBHOOK_ERROR]", sheetErr);
    }

    return NextResponse.json({
      success: true,
      referralCode: ref,
      message: "Successfully added to the waitlist.",
    });
  } catch (error: any) {
    console.error("[WAITLIST_API_ERROR]", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process waitlist signup." },
      { status: 500 }
    );
  }
}
