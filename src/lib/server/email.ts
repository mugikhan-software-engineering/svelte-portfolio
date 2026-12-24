import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2';

export interface ContactRequest {
	name: string;
	email: string;
	service: string;
	message: string;
}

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
					TemplateData: JSON.stringify({ name, service, email, message })
				}
			}
		})
	);
}
