import { z } from 'zod';

export const services = [
	'Crossplatform mobile application',
	'Responsive website',
	'Ecommerce website',
	'Other'
] as const;

const controlCharacters = /\p{Cc}/u;
const controlCharactersExceptWhitespace = /[^\P{Cc}\t\n\r]/u;

export const contactSchema = z.strictObject({
	name: z
		.string()
		.trim()
		.min(1, 'Please enter your name')
		.max(100, 'Please enter a name of 100 characters or fewer')
		.refine((name) => !controlCharacters.test(name), 'Please enter a valid name'),
	email: z
		.string()
		.trim()
		.max(254, 'Please enter a valid email address')
		.pipe(z.email('Please enter a valid email address')),
	service: z.enum(services),
	message: z
		.string()
		.trim()
		.min(20, 'Please enter message longer than 20 characters')
		.max(1000, 'Please enter a message of 1000 characters or fewer')
		.refine(
			(message) => !controlCharactersExceptWhitespace.test(message),
			'Please enter a valid message'
		)
});

export const contactRequestSchema = contactSchema.extend({
	token: z.string().min(1, 'Invalid CAPTCHA').max(2048, 'Invalid CAPTCHA')
});

export type Contact = z.infer<typeof contactSchema>;

export interface ContactResponse {
	success: boolean;
	description: string;
}
