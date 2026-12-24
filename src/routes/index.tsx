import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { ContactForm } from '#lib/components/contact_form.tsx';
import { Hero } from '#lib/components/hero.tsx';
import { Services } from '#lib/components/services.tsx';
import { Story } from '#lib/components/story.tsx';
import { WorkExperience } from '#lib/components/work_experience.tsx';
import type { Contact } from '#lib/contact.ts';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
	const [typedName, setTypedName] = useState('');
	const [choice, setChoice] = useState<{ service: Contact['service'] }>();
	const appName = typedName.trim() || 'Your app';

	return (
		<>
			<Hero appName={appName} />
			<Story appName={appName} typedName={typedName} onNameChange={setTypedName} />
			<Services appName={appName} onChoose={(service) => setChoice({ service })} />
			<WorkExperience />
			<ContactForm appName={appName} typedName={typedName} choice={choice} />
		</>
	);
}
