import { fail } from '@sveltejs/kit';
import { sendContactEmail } from '#lib/server/email.ts';
import { validateToken } from '#lib/server/turnstile.ts';
import type { Actions, PageServerLoad } from './$types';

export const load = (async () => {
	return {};
}) satisfies PageServerLoad;

export const actions: Actions = {
	sendEmail: async ({ request }) => {
		const data = await request.formData();
		const isDev = import.meta.env.DEV;

		if (!isDev) {
			const token = data.get('cf-turnstile-response')?.toString() ?? '';
			const { success, error } = await validateToken(token);
			if (!success) {
				return fail(401, { description: 'Invalid CAPTCHA', error });
			}
		}

		const contactFormData = {
			name: data.get('name')?.toString() ?? '',
			email: data.get('email')?.toString() ?? '',
			service: data.get('service')?.toString() ?? '',
			message: data.get('message')?.toString() ?? ''
		};

		if (
			!contactFormData.email ||
			!contactFormData.name ||
			!contactFormData.message ||
			!contactFormData.service
		) {
			return fail(422, {
				description: 'Please fill in all fields',
				error: 'missing values'
			});
		}

		if (isDev) {
			console.log('Contact form', contactFormData);
			return { success: true, description: 'Email sent!' };
		}

		try {
			await sendContactEmail(contactFormData);
			return { success: true, description: 'Your email has been sent!' };
		} catch (error) {
			console.error('Error sending email', error);
			const description = 'Your email failed to send!';
			return fail(400, { description, error: description });
		}
	}
};
