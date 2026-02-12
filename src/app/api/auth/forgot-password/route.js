import { connectDB } from "@/lib/db";
import User from "@/models/User";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { sendResetEmail } from "@/lib/mailer";

export async function POST(request) {
  try {
   
    const { email } = await request.json();

    if (!email) {
      return new Response(
        JSON.stringify({ message: "Email is required" }),
        { status: 400 }
      );
    }

    await connectDB();

   
    const user = await User.findOne({ email });

    
    
    if (!user) {
      return new Response(
        JSON.stringify({
          message: "If an account exists, a password reset link has been sent.",
        }),
        { status: 200 }
      );
    }

    
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = Date.now() + 6*60 * 60 * 1000; // 6 hours

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    await user.save();

    // const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`;

    try {
          await sendResetEmail(email, resetToken);
        } catch (emailError) {
          console.error("Send reset email failed:", emailError);
        }
    
    
    // const transporter = nodemailer.createTransport({
    //   host: process.env.SMTP_HOST,
    //   port: process.env.SMTP_PORT,
    //   secure: false,
    //   auth: {
    //     user: process.env.SMTP_USER,
    //     pass: process.env.SMTP_PASS,
    //   },
    // });

    // await transporter.sendMail({
    //   from: `"CRM Support" <${process.env.SMTP_USER}>`,
    //   to: user.email,
    //   subject: "Reset your password",
    //   html: `
    //     <p>Hello ${user.username || "User"},</p>
    //     <p>You requested to reset your password.</p>
    //     <p>
    //       <a href="${resetLink}">
    //         Click here to reset your password
    //       </a>
    //     </p>
    //     <p>This link will expire in 15 minutes.</p>
    //     <p>If you did not request this, please ignore this email.</p>
    //   `,
    // });

    /* ---------------- Response ---------------- */
    return new Response(
      JSON.stringify({
        message: "If an account exists, a password reset link has been sent.",
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return new Response(
      JSON.stringify({ message: "Server error" }),
      { status: 500 }
    );
  }
}
