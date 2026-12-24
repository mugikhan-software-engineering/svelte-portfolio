import type { Experience } from '#lib/experience.ts';

export function ExperienceCard({ experience, order }: { experience: Experience; order: string }) {
	return (
		<div className={`experience-card flex-1 w-[calc(100%-4rem)] p-4 mx-5 my-4 ${order}`}>
			<div className="flex items-center justify-between space-x-2 mb-1">
				<div className="font-bold">{experience.companyName}</div>
				{experience.subtitle && <div className="text-white-500">{experience.subtitle}</div>}
			</div>
			<div className="mb-2">{experience.position}</div>
			<div className="mb-1">{experience.description}</div>
			<div className="flex flex-row flex-wrap gap-x-1 gap-y-1 mb-1">
				{experience.tech.map((technology) => (
					<span
						key={technology}
						className="chip preset-outlined-primary-500 rounded-md px-3 py-1 text-xs"
					>
						{technology}
					</span>
				))}
			</div>

			<div className="md:hidden flex flex-row items-end justify-end space-x-2 mb-1">
				<div className="font-bold">
					<time dateTime="2018-04-01">{experience.dateFrom}</time>
					{' - '}
					<time dateTime="2018-10-30">{experience.dateTo}</time>
				</div>
			</div>
		</div>
	);
}
