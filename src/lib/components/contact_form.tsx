import { useForm, useStore } from '@tanstack/react-form';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { AtSignIcon, Send } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { shop } from '#lib/bricks.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';
import { GithubIcon } from '#lib/components/github_icon.tsx';
import { LinkedinIcon } from '#lib/components/linkedin_icon.tsx';
import { contactSchema, services, type Contact, type ContactResponse } from '#lib/contact.ts';
import { showErrorToast, showSuccessToast } from '#lib/toasts.ts';

const defaultValues: Contact = { name: '', email: '', service: services[0], message: '' };

async function sendContact(contact: Contact, token: string): Promise<ContactResponse> {
	try {
		const response = await fetch('/api/contact', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ ...contact, token })
		});
		return await response.json();
	} catch {
		return { success: false, description: 'Your email failed to send!' };
	}
}

function ErrorMessage({ errors }: { errors: ({ message: string } | undefined)[] }) {
	const message = errors[0]?.message;
	return message && <span className="error-message">{message}</span>;
}

const introduce = (businessName: string) =>
	businessName.trim() && `My business is called ${businessName.trim()}. `;

export function ContactForm({ sign, businessName }: { sign: string; businessName: string }) {
	const formElement = useRef<HTMLFormElement>(null);
	const turnstile = useRef<TurnstileInstance>(null);

	const form = useForm({
		defaultValues,
		validators: { onChange: contactSchema },
		onSubmit: async ({ value }) => {
			const token = new FormData(formElement.current!).get('cf-turnstile-response');
			const { success, description } = await sendContact(value, token?.toString() ?? '');
			if (success) {
				form.reset();
				showSuccessToast(description);
			} else {
				showErrorToast(description);
			}
			// Cloudflare accepts each token once.
			turnstile.current?.reset();
		}
	});
	const isComplete = useStore(form.store, ({ values }) => contactSchema.safeParse(values).success);
	const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

	const introduction = useRef('');
	useEffect(() => {
		const next = introduce(businessName);
		// Keep a message the visitor has already edited.
		if (form.getFieldValue('message') === introduction.current) {
			form.setFieldValue('message', next);
		}
		introduction.current = next;
	}, [businessName, form]);

	return (
		<section id="contact" className="contact">
			<div className="contact-intro">
				<h2>Tell me what you want to build</h2>
				<p>A few lines are enough. Your message comes straight to me.</p>
				<div className="contact-links">
					<a href="mailto:mugikhan@gmail.com" className="contact-link">
						<AtSignIcon size={24} /> <span>Email</span>
					</a>

					<a
						href="https://www.linkedin.com/in/mughees-khan-9261aa15b/"
						target="_blank"
						rel="noopener noreferrer"
						className="contact-link"
					>
						<LinkedinIcon />
						<span>LinkedIn</span>
					</a>
					<a
						href="https://github.com/mugikhan"
						target="_blank"
						rel="noopener noreferrer"
						className="contact-link"
					>
						<GithubIcon />
						<span>GitHub</span>
					</a>
				</div>
				<BrickModel bricks={shop} sign={sign} className="contact-shop" />
			</div>

			<form
				ref={formElement}
				noValidate
				className="contact-form"
				method="POST"
				action="/api/contact"
				onSubmit={(event) => {
					event.preventDefault();
					void form.handleSubmit();
				}}
			>
				<div className="form-row">
					<form.Field name="name">
						{(field) => (
							<label className="field">
								<span className="label-text">Name</span>
								<input
									name={field.name}
									type="text"
									placeholder="Your name"
									required
									value={field.state.value}
									onChange={(event) => field.handleChange(event.target.value)}
									onBlur={field.handleBlur}
									data-invalid={!field.state.meta.isValid}
								/>
								<ErrorMessage errors={field.state.meta.errors} />
							</label>
						)}
					</form.Field>
					<form.Field name="email">
						{(field) => (
							<label className="field">
								<span className="label-text">Email</span>
								<input
									name={field.name}
									type="email"
									placeholder="Your email"
									autoComplete="email"
									required
									value={field.state.value}
									onChange={(event) => field.handleChange(event.target.value)}
									onBlur={field.handleBlur}
									data-invalid={!field.state.meta.isValid}
								/>
								<ErrorMessage errors={field.state.meta.errors} />
							</label>
						)}
					</form.Field>
				</div>

				<form.Field name="service">
					{(field) => (
						<label className="field">
							<span className="label-text">What are you interested in?</span>
							<select
								name={field.name}
								required
								value={field.state.value}
								onChange={(event) => field.handleChange(event.target.value as Contact['service'])}
								onBlur={field.handleBlur}
							>
								{services.map((service) => (
									<option key={service} value={service}>
										{service}
									</option>
								))}
							</select>
						</label>
					)}
				</form.Field>
				<form.Field name="message">
					{(field) => (
						<label className="field">
							<span className="label-text">Message</span>

							<textarea
								name={field.name}
								rows={4}
								required
								maxLength={1000}
								placeholder="Let me know a little about your idea or project..."
								value={field.state.value}
								onChange={(event) => field.handleChange(event.target.value)}
								onBlur={field.handleBlur}
								data-invalid={!field.state.meta.isValid}
							/>
							<ErrorMessage errors={field.state.meta.errors} />
						</label>
					)}
				</form.Field>
				<div className="turnstile-wrapper">
					<Turnstile
						ref={turnstile}
						siteKey="0x4AAAAAAAevj-w71wPNa1Ya"
						options={{ theme: 'light', size: 'flexible' }}
					/>
				</div>
				<div
					className={isComplete && !isSubmitting ? 'submit-wrapper' : 'submit-wrapper is-blocked'}
				>
					<button type="submit" className="button" disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<span className="button-text">Sending</span>
								<span className="sending-dots" aria-hidden="true">
									<span />
									<span />
									<span />
								</span>
							</>
						) : (
							<>
								<span className="button-text">Send Message</span>
								<Send size={20} />
							</>
						)}
					</button>
				</div>
			</form>
		</section>
	);
}
