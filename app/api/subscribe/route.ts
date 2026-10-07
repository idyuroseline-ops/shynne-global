import { NextResponse } from "next/server";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, quizData, scanData, referralCode } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Friend";
    const fromAddress = process.env.RESEND_FROM_EMAIL || "SHYNNE <onboarding@resend.dev>";
    const adminNotify = process.env.NOTIFICATION_EMAIL || "rossieityokumbul@gmail.com";

    if (resend) {
      // Send diagnostic report email
      await resend.emails.send({
        from: fromAddress,
        to: email,
        subject: "Your SHYNNE Skin Profile & Climate Diagnostic Report ✧",
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #17221C; background: #F9F7F2; border-radius: 16px;">
            <p style="font-size: 12px; font-weight: 700; color: #C68B59; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 10px;">SHYNNE DIAGNOSTIC INTELLIGENCE</p>
            <h1 style="font-size: 24px; color: #17221C; margin: 0 0 16px;">Here is your personalized skin summary, ${firstName || "there"}.</h1>
            <p style="font-size: 15px; color: #5A6860; line-height: 1.6;">Thank you for completing your skin evaluation. Below is your preliminary diagnostic profile based on your responses and African climate zone.</p>
            
            <div style="background: #FFFFFF; border-radius: 12px; padding: 20px; margin: 24px 0; border: 1px solid rgba(0,0,0,0.06);">
              <h3 style="font-size: 16px; margin: 0 0 12px; color: #273B31;">Profile Highlights</h3>
              <p style="font-size: 14px; margin: 6px 0; color: #17221C;"><strong>Primary Concern:</strong> ${quizData?.concern || "Custom Assessment"}</p>
              <p style="font-size: 14px; margin: 6px 0; color: #17221C;"><strong>Skin Type:</strong> ${quizData?.skinType || "Combination / Melanin-Rich"}</p>
              <p style="font-size: 14px; margin: 6px 0; color: #17221C;"><strong>Location & Climate:</strong> ${quizData?.city || "West Africa"} (${quizData?.country || "Nigeria"})</p>
              <p style="font-size: 14px; margin: 6px 0; color: #17221C;"><strong>Current Routine:</strong> ${quizData?.routine || "Foundational"}</p>
            </div>

            <div style="background: #141E18; color: #FFFFFF; border-radius: 12px; padding: 20px; margin: 24px 0;">
              <p style="font-size: 11px; text-transform: uppercase; color: #C8F135; letter-spacing: 0.08em; font-weight: 700; margin: 0 0 6px;">Climate Action Strategy</p>
              <p style="font-size: 14px; line-height: 1.6; margin: 0; color: rgba(255,255,255,0.9);">
                Prioritize lightweight hydration layers and antioxidant defense (Niacinamide + Vitamin C). Avoid heavy mineral occlusives during high humidity; focus on barrier replenishment post-cleansing.
              </p>
            </div>

            <hr style="border: none; border-top: 1px solid rgba(0,0,0,0.08); margin: 32px 0 16px;" />
            <p style="font-size: 12px; color: #8A968F; margin: 0;">Made for your skin. Made for your melanin. Made for your climate.<br />© 2026 SHYNNE Inc.</p>
          </div>
        `,
      });

      // Notify admin
      await resend.emails.send({
        from: fromAddress,
        to: adminNotify,
        subject: `New Diagnostic Lead: ${fullName} (${email})`,
        html: `
          <h3>Diagnostic Submission</h3>
          <p><strong>Name:</strong> ${fullName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <pre>${JSON.stringify({ quizData, scanData, referralCode }, null, 2)}</pre>
        `,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Diagnostic profile processed.",
    });
  } catch (error: any) {
    console.error("[SUBSCRIBE_API_ERROR]", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process subscription." },
      { status: 500 }
    );
  }
}
