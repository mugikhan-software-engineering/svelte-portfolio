import { useForm, useStore } from '@tanstack/react-form';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { AtSignIcon, Send } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import { phone } from '#lib/brick_models.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';
import { GithubIcon } from '#lib/components/github_icon.tsx';
import { LinkedinIcon } from '#lib/components/linkedin_icon.tsx';
import { contactSchema, type Contact, type ContactResponse } from '#lib/contact.ts';

const choices: { service: Contact['service']; label: string }[] = [
	{ service: 'Responsive website', label: 'A website' },
	{ service: 'Ecommerce website', label: 'An online shop' },
	{ service: 'Crossplatform mobile application', label: 'A mobile app' },
	{ service: 'Other', label: 'Not sure yet' }
];

const defaultValues: Contact = { name: '', email: '', service: 'Other', message: '' };

const fieldsInOrder = ['message', 'name', 'email'] as const;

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

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'onChange'> {
	label: string;
	error?: string;
	isLong?: boolean;
	onChange: (value: string) => void;
}

function TextField({ label, error, isLong = false, onChange, ...props }: TextFieldProps) {
	const id = useId();
	const shared = {
		id,
		required: true,
		'aria-invalid': Boolean(error),
		'aria-describedby': error ? `${id}-error` : undefined
	};
	return (
		<div className="field">
			<label htmlFor={id}>{label}</label>
			{isLong ? (
				<textarea
					{...shared}
					name={props.name}
					rows={4}
					maxLength={1000}
					placeholder={props.placeholder}
					value={props.value}
					onChange={(event) => onChange(event.target.value)}
				/>
			) : (
				<input {...shared} {...props} onChange={(event) => onChange(event.target.value)} />
			)}
			{error && (
				<p id={`${id}-error`} className="error-message">
					{error}
				</p>
			)}
		</div>
	);
}

function SentMessage({ contact, onReset }: { contact: Contact; onReset: () => void }) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);
	return (
		<div className="contact-form contact-sent">
			<h3 ref={heading} tabIndex={-1}>
				Thanks, {contact.name.trim()}!
			</h3>
			<p>
				Your message is on its way to me. I&apos;ll reply to <strong>{contact.email.trim()}</strong>
				.
			</p>
			<button type="button" className="text-button" onClick={onReset}>
				Send another message
			</button>
		</div>
	);
}

const introduce = (typedName: string) =>
	typedName.trim() && `I want to call it ${typedName.trim()}. `;

interface Props {
	appName: string;
	typedName: string;
	/** A new object for each choice, so the same choice can apply twice. */
	choice?: { service: Contact['service'] };
}

export function ContactForm({ appName, typedName, choice }: Props) {
	const formElement = useRef<HTMLFormElement>(null);
	const turnstile = useRef<TurnstileInstance>(null);
	const [sent, setSent] = useState<{ contact: Contact; choice: Props['choice'] }>();
	const [failure, setFailure] = useState('');

	const form = useForm({
		defaultValues,
		canSubmitWhenInvalid: true,
		validators: { onChange: contactSchema },
		onSubmitInvalid: ({ formApi }) => {
			const invalid = fieldsInOrder.find((name) => !formApi.getFieldMeta(name)?.isValid);
			if (invalid) formElement.current?.querySelector<HTMLElement>(`[name=${invalid}]`)?.focus();
		},
		onSubmit: async ({ value }) => {
			setFailure('');
			const token = new FormData(formElement.current!).get('cf-turnstile-response')?.toString();
			if (!token) {
				setFailure('Please wait for the security check to finish, then try again.');
				return;
			}
			const { success, description } = await sendContact(value, token);
			if (success) {
				setSent({ contact: value, choice });
				form.reset();
				return;
			}
			setFailure(description);
			// Cloudflare accepts each token once.
			turnstile.current?.reset();
		}
	});
	const isSubmitting = useStore(form.store, (state) => state.isSubmitting);
	const hasTriedToSend = useStore(form.store, (state) => state.submissionAttempts > 0);

	const introduction = useRef('');
	useEffect(() => {
		const next = introduce(typedName);
		// Keep a message the visitor has already edited.
		if (form.getFieldValue('message') === introduction.current) {
			form.setFieldValue('message', next);
		}
		introduction.current = next;
	}, [typedName, form]);

	useEffect(() => {
		if (choice) form.setFieldValue('service', choice.service);
	}, [choice, form]);

	const errorFor = (meta: { errors: ({ message: string } | undefined)[] }) =>
		hasTriedToSend ? meta.errors[0]?.message : undefined;

	return (
		<section id="contact" className="contact">
			<div className="contact-intro">
				<h2>Tell me what you want to build</h2>
				<p>A few lines are enough. Your message comes straight to me.</p>
				<div className="contact-links">
					<a href="mailto:mugikhan@gmail.com" className="contact-link">
						<AtSignIcon size={24} /> <span>mugikhan@gmail.com</span>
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
				<BrickModel model={phone} name={appName} isBelowFold className="contact-phone" />
			</div>

			{sent?.choice === choice && sent ? (
				<SentMessage contact={sent.contact} onReset={() => setSent(undefined)} />
			) : (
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
					<form.Field name="service">
						{(field) => (
							<fieldset className="choices">
								<legend>What do you need?</legend>
								{choices.map(({ service, label }) => (
									<label key={service} className="choice">
										<input
											type="radio"
											name={field.name}
											value={service}
											checked={field.state.value === service}
											onChange={() => field.handleChange(service)}
										/>
										<span>{label}</span>
									</label>
								))}
							</fieldset>
						)}
					</form.Field>
					<form.Field name="message">
						{(field) => (
							<TextField
								label="What do you have in mind?"
								name={field.name}
								isLong
								placeholder="I run a bakery and want customers to order online."
								value={field.state.value}
								onChange={field.handleChange}
								error={errorFor(field.state.meta)}
							/>
						)}
					</form.Field>
					<div className="form-row">
						<form.Field name="name">
							{(field) => (
								<TextField
									label="Your name"
									name={field.name}
									type="text"
									autoComplete="name"
									value={field.state.value}
									onChange={field.handleChange}
									error={errorFor(field.state.meta)}
								/>
							)}
						</form.Field>
						<form.Field name="email">
							{(field) => (
								<TextField
									label="Your email"
									name={field.name}
									type="email"
									autoComplete="email"
									value={field.state.value}
									onChange={field.handleChange}
									error={errorFor(field.state.meta)}
								/>
							)}
						</form.Field>
					</div>
					<div className="turnstile-wrapper">
						<Turnstile
							ref={turnstile}
							siteKey="0x4AAAAAAAevj-w71wPNa1Ya"
							options={{ theme: 'light', size: 'flexible' }}
						/>
					</div>
					{failure && (
						<p role="alert" className="error-message">
							{failure} You can also email me at{' '}
							<a href="mailto:mugikhan@gmail.com">mugikhan@gmail.com</a>.
						</p>
					)}
					<button type="submit" className="button" disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								Sending
								<span className="sending-dots" aria-hidden="true">
									<span />
									<span />
									<span />
								</span>
							</>
						) : (
							<>
								Send message <Send size={20} />
							</>
						)}
					</button>
				</form>
			)}
		</section>
	);
}
