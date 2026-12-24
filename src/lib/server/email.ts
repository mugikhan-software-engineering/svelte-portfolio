import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2';

export interface ContactRequest {
	name: string;
	email: string;
	service: string;
	message: string;
}

const htmlEntities: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;'
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => htmlEntities[char]);

export async function sendContactEmail({ name, email, service, message }: ContactRequest) {
	const contactEmail = process.env.CONTACT_EMAIL;
	const templateName = process.env.EMAIL_TEMPLATE;
	if (!contactEmail || !templateName) throw new Error('The contact email is not configured.');

	await new SESv2Client().send(
		new SendEmailCommand({
			Destination: { ToAddresses: [contactEmail] },
			FromEmailAddress: contactEmail,
			ReplyToAddresses: [email],
			Content: {
				Template: {
					TemplateName: templateName,
					// SES puts these values into the HTML template without escaping them.
					TemplateData: JSON.stringify({
						name: escapeHtml(name),
						service: escapeHtml(service),
						email: escapeHtml(email),
						message: escapeHtml(message)
					})
				}
			}
		})
	);
}
