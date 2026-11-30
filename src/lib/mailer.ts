import nodemailer from "nodemailer";

export async function sendVerificationEmail(params: {
  to: string;
  name: string;
  verifyUrl: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const host = process.env.SMTP_HOST?.trim().replace(/^"|"$/g, "");
  const port = Number(process.env.SMTP_PORT?.trim() || 587);
  const user = process.env.SMTP_USER?.trim().replace(/^"|"$/g, "");
  const pass = process.env.SMTP_PASS?.trim().replace(/^"|"$/g, "");
  const from =
    process.env.SMTP_FROM?.trim().replace(/^"|"$/g, "") ||
    `"SIPEN-NUNUKAN (Dinas Pendidikan)" <${user || "no-reply@nunukankab.go.id"}>`;

  if (!host || !user || !pass) {
    console.log(
      `[SIPEN-NUNUKAN] Link Verifikasi Email untuk ${params.to}: ${params.verifyUrl}`
    );
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from,
      replyTo: user,
      to: params.to,
      subject: "Verifikasi & Aktivasi Akun Pemohon — SIPEN Dinas Pendidikan Kab. Nunukan",
      text: [
        `Yth. ${params.name},`,
        "",
        "Terima kasih telah mendaftar pada Portal Perizinan Satuan Pendidikan Kabupaten Nunukan (SIPEN-NUNUKAN).",
        "Silakan buka tautan berikut untuk memverifikasi alamat email dan mengaktifkan akun Anda:",
        params.verifyUrl,
        "",
        "Tautan ini berlaku selama 24 jam.",
        "Hormat kami, Dinas Pendidikan Kabupaten Nunukan",
      ].join("\n"),
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: #0F2C59; color: #ffffff; padding: 20px 24px;">
          <div style="font-size: 12px; color: #fcd34d; font-weight: bold; text-transform: uppercase;">Dinas Pendidikan Kabupaten Nunukan</div>
          <div style="font-size: 18px; font-weight: bold; margin-top: 4px;">Verifikasi Akun Pemohon SK</div>
        </div>
        <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
          <p>Yth. <strong>${params.name}</strong>,</p>
          <p>Terima kasih telah mendaftar pada Portal Perizinan Satuan Pendidikan Kabupaten Nunukan (<strong>SIPEN-NUNUKAN</strong>).</p>
          <p>Silakan klik tombol di bawah ini untuk memverifikasi alamat email dan mengaktifkan akun Anda agar dapat login:</p>
          <p style="text-align: center; margin: 24px 0;">
            <a href="${params.verifyUrl}" style="display: inline-block; background: #d97706; color: #ffffff; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px;">
              Verifikasi &amp; Aktifkan Akun
            </a>
          </p>
          <p style="font-size: 12px; color: #64748b;">Atau salin tautan berikut ke browser Anda:<br/><a href="${params.verifyUrl}">${params.verifyUrl}</a></p>
          <p style="font-size: 12px; color: #64748b;">Tautan ini berlaku selama 24 jam.</p>
        </div>
      </div>
    `,
    });

    return { sent: true };
  } catch (err) {
    console.error("[SIPEN-NUNUKAN] SMTP sendMail error:", err);
    return { sent: false, reason: "SMTP_SEND_FAILED" };
  }
}
