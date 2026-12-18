import { MailtrapClient } from 'mailtrap'

export type ContactNotification = {
  name: string
  email: string
  phone: string
  message: string
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
}

export async function sendContactNotification(data: ContactNotification) {
  const token = process.env.MAILTRAP_API_TOKEN
  const senderEmail = process.env.MAILTRAP_SENDER_EMAIL || 'hello@hakhant.com'
  const recipientEmail = process.env.CONTACT_RECEIVER || 'hakhant21@gmail.com'
  if (!token) {
    throw new Error('MAILTRAP_API_TOKEN is not configured.')
  }

  const useSandbox = process.env.MAILTRAP_USE_SANDBOX === 'true'
  const sandboxId = useSandbox ? Number(process.env.MAILTRAP_SANDBOX_ID) : undefined
  if (useSandbox && (!sandboxId || !Number.isInteger(sandboxId))) {
    throw new Error('MAILTRAP_SANDBOX_ID is required when sandbox mode is enabled.')
  }

  const client = new MailtrapClient({ token, sandbox: useSandbox, sandboxId })
  const safeName = escapeHtml(data.name)
  const safeEmail = escapeHtml(data.email)
  const safePhone = escapeHtml(data.phone || 'Not provided')
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, '<br>')
  const subjectName = data.name.replace(/[\r\n]+/g, ' ').slice(0, 100)

  return client.send({
    from: {
      name: process.env.MAILTRAP_SENDER_NAME || 'Mailtrap Test',
      email: senderEmail,
    },
    to: [{ email: recipientEmail }],
    reply_to: { name: data.name, email: data.email },
    subject: `New portfolio message from ${subjectName}`,
    category: 'Portfolio contact',
    text: `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || 'Not provided'}\n\n${data.message}`,
    html: `<main style="font:15px/1.6 Arial,sans-serif;color:#14231f;max-width:640px;margin:auto;padding:28px"><p style="color:#227b68;font-size:12px;letter-spacing:.12em;text-transform:uppercase">Portfolio contact</p><h1 style="font-size:24px">A new message from ${safeName}</h1><p><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p><p><strong>Phone:</strong> ${safePhone}</p><hr style="border:0;border-top:1px solid #dce5df;margin:24px 0"><p>${safeMessage}</p></main>`,
  })
}
