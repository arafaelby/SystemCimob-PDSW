
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const brevoConfigurado = () => Boolean(
    process.env.BREVO_API_KEY &&
    process.env.BREVO_SENDER_EMAIL
);

const gmailConfigurado = () => Boolean(
    env.SMTP_HOST &&
    env.SMTP_FROM &&
    env.SMTP_USER &&
    env.SMTP_PASSWORD
);

export const smtpConfigurado = () =>
    brevoConfigurado() || gmailConfigurado();

export async function enviarRecuperacao(email, token) {
    const url = new URL('/redefinir-senha', env.FRONTEND_URL);
    url.searchParams.set('token', token);

    const subject = 'Redefinição de senha da sua conta SystemCImob';

    const text = `Olá,

Recebemos uma solicitação para redefinir a senha da sua conta no SystemCImob.

Para cadastrar uma nova senha, acesse: ${url.href}

O link é válido por 30 minutos e pode ser utilizado apenas uma vez.

Caso não tenha solicitado essa alteração, ignore esta mensagem.

Atenciosamente,
Equipe SystemCImob`;

    if (brevoConfigurado()) {
        const response = await fetch(
            'https://api.brevo.com/v3/smtp/email',
            {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'content-type': 'application/json',
                    'api-key': process.env.BREVO_API_KEY
                },
                body: JSON.stringify({
                    sender: {
                        name: process.env.BREVO_SENDER_NAME || 'SystemCImob',
                        email: process.env.BREVO_SENDER_EMAIL
                    },
                    to: [{ email }],
                    subject,
                    textContent: text
                }),
                signal: AbortSignal.timeout(15000)
            }
        );

        if (!response.ok) {
            throw new Error(
                `Falha no envio pelo Brevo: HTTP ${response.status}`
            );
        }

        return;
    }

    const transport = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE === 'true',
        requireTLS: env.SMTP_SECURE !== 'true',
        auth: {
            user: env.SMTP_USER,
            pass: env.SMTP_PASSWORD
        },
        connectionTimeout: 10000,
        socketTimeout: 15000
    });

    await transport.sendMail({
        from: env.SMTP_FROM,
        to: email,
        subject,
        text
    });
}
