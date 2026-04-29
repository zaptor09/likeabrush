import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || "TapX <noreply@tapx.io>";
const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";

/** Envoie le voucher gagné au client */
export async function sendVoucherEmail(params: {
  to: string;
  companyName: string;
  lotName: string;
  mailText: string;
}): Promise<void> {
  const { to, companyName, lotName, mailText } = params;

  await resend.emails.send({
    from: FROM,
    to,
    subject: `🎉 Vous avez gagné : ${lotName} — ${companyName}`,
    html: `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Votre lot TapX</title>
</head>
<body style="margin:0;padding:0;background:#f7f7f7;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#FF6B35;padding:32px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:28px;">🎰 Félicitations !</h1>
              <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;font-size:16px;">${companyName}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px;text-align:center;">
              <p style="font-size:18px;color:#555;margin:0 0 16px;">Vous avez gagné :</p>
              <div style="background:#FFF3EE;border:2px solid #FF6B35;border-radius:8px;padding:20px 32px;display:inline-block;">
                <p style="font-size:24px;font-weight:bold;color:#FF6B35;margin:0;">${lotName}</p>
              </div>
              <div style="margin:32px 0;padding:20px;background:#f9f9f9;border-radius:8px;text-align:left;">
                <p style="color:#333;font-size:15px;line-height:1.6;margin:0;">${mailText}</p>
              </div>
              <p style="font-size:13px;color:#999;margin:0;">Ce bon est valable à présenter en boutique.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f7f7f7;text-align:center;border-top:1px solid #eee;">
              <p style="font-size:12px;color:#aaa;margin:0;">
                Envoyé via <a href="${FRONT_URL}" style="color:#FF6B35;text-decoration:none;">TapX</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  });
}

/** Envoie le lien de réinitialisation de mot de passe */
export async function sendPasswordResetEmail(params: {
  to: string;
  resetToken: string;
}): Promise<void> {
  const { to, resetToken } = params;
  const link = `${FRONT_URL}/reset?token=${resetToken}`;

  await resend.emails.send({
    from: FROM,
    to,
    subject: "Réinitialisation de votre mot de passe TapX",
    html: `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8" /><title>Réinitialisation</title></head>
<body style="font-family:Arial,sans-serif;background:#f7f7f7;padding:40px 20px;">
  <div style="max-width:500px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
    <h2 style="color:#FF6B35;">Réinitialisation de mot de passe</h2>
    <p style="color:#555;">Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe. Ce lien expire dans 1 heure.</p>
    <a href="${link}"
       style="display:inline-block;background:#FF6B35;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin:16px 0;">
      Réinitialiser mon mot de passe
    </a>
    <p style="color:#999;font-size:12px;">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
  </div>
</body>
</html>`,
  });
}
