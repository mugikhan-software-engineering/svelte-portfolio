import { contactRequestSchema, contactSchema, type ContactResponse } from '#lib/contact.ts';
import { sendContactEmail } from '#lib/server/email.server.ts';
import { isValidToken } from '#lib/server/turnstile.server.ts';

const maxBodyBytes = 16 * 1024;

const reply = (status: number, description: string) =>
	Response.json({ success: status === 200, description } satisfies ContactResponse, {
		status,
		headers: { 'cache-control': 'no-store' }
	});

function parseJson(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}

export async function handleContact(request: Request) {
	// Browsers send a CORS preflight for JSON, so another site cannot post here with a plain form.
	if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
		return reply(415, 'Please send JSON');
	}
	if (Number(request.headers.get('content-length')) > maxBodyBytes) {
		return reply(413, 'Your message is too long');
	}
	const body = await request.arrayBuffer();
	if (body.byteLength > maxBodyBytes) return reply(413, 'Your message is too long');

	const input = parseJson(new TextDecoder().decode(body));

	if (import.meta.env.DEV) {
		const { token: _, ...fields } = Object(input);
		const contact = contactSchema.safeParse(fields);
		if (!contact.success) return reply(422, contact.error.issues[0].message);
		console.log('Contact form', contact.data);
		return reply(200, 'Email sent!');
	}

	const result = contactRequestSchema.safeParse(input);
	if (!result.success) return reply(422, result.error.issues[0].message);
	const { token, ...contact } = result.data;

	try {
		if (!(await isValidToken(token))) return reply(401, 'Invalid CAPTCHA');
		await sendContactEmail(contact);
		return reply(200, 'Your email has been sent!');
	} catch (error) {
		console.error('Error sending email', error);
		return reply(400, 'Your email failed to send!');
	}
}
