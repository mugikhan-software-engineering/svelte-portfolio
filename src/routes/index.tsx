import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { ContactForm } from '#lib/components/contact_form.tsx';
import { Hero } from '#lib/components/hero.tsx';
import { Services } from '#lib/components/services.tsx';
import { Story } from '#lib/components/story.tsx';
import { WorkExperience } from '#lib/components/work_experience.tsx';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
	const [businessName, setBusinessName] = useState('');
	const sign = businessName.trim() || 'Your shop';

	return (
		<>
			<Hero sign={sign} />
			<Story sign={sign} businessName={businessName} onBusinessNameChange={setBusinessName} />
			<Services />
			<WorkExperience />
			<ContactForm sign={sign} businessName={businessName} />
		</>
	);
}
