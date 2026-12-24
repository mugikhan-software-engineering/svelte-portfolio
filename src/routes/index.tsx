import { createFileRoute } from '@tanstack/react-router';
import { AboutMe } from '#lib/components/about_me.tsx';
import { ContactForm } from '#lib/components/contact_form.tsx';
import { Hero } from '#lib/components/hero.tsx';
import { SectionTitle } from '#lib/components/section_title.tsx';
import { Services } from '#lib/components/services.tsx';
import { Timeline } from '#lib/components/timeline.tsx';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
	return (
		<>
			<Hero />

			<div className="container">
				<section id="about" className="my-12 flex h-fit w-screen flex-col">
					<SectionTitle title="INTRODUCTION" subtitle="Overview" />
					<AboutMe />
				</section>

				<section id="services" className="flex h-fit w-screen flex-col">
					<SectionTitle title="WHAT I DO" subtitle="Services" />
					<Services />
				</section>

				<section id="experience" className="flex h-fit w-screen flex-col">
					<SectionTitle title="WHAT I'VE DONE SO FAR" subtitle="Work Experience" />
					<Timeline />
				</section>

				<section id="contact" className="my-8 flex h-fit w-screen flex-col">
					<SectionTitle title="GET IN TOUCH" subtitle="Contact" />
					<ContactForm />
				</section>
			</div>
		</>
	);
}
