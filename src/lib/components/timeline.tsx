import { dynexIt, entelectStdBank, entelectOM, journeyApps } from '#lib/experience.ts';
import { ExperienceCard } from '#lib/components/experience_card.tsx';

import { Code } from 'lucide-react';

export function Timeline() {
	return (
		<div className="relative space-y-8 py-4 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:-translate-x-px before:bg-linear-to-b before:from-transparent before:via-[#5ba9fd] before:to-transparent md:before:ml-0 md:before:left-1/2 md:before:-translate-x-1/2">
			{/* Item #1 */}
			<div className="is-active group relative flex flex-wrap items-center justify-start md:flex-row md:items-center md:justify-between">
				<ExperienceCard experience={journeyApps} order="order-2 md:order-1" />
				{/* Icon */}
				<div className="order-1 z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[rgba(22,19,35,0.95)] to-[rgba(15,12,28,0.98)] border-2 border-primary-50-950 p-2 shadow-lg md:order-2">
					<Code size={24} className="text-white" />
				</div>
				{/* Card */}
				<div className="order-3 mx-5 hidden w-[calc(100%-4rem)] flex-1 items-center justify-end rounded p-4 md:order-3 md:flex">
					<div className="flex items-center gap-2 rounded-lg bg-[rgba(91,169,253,0.1)] border border-[rgba(91,169,253,0.2)] px-4 py-2">
						<div className="text-sm font-semibold text-white">
							<time dateTime="2018-04-01">{journeyApps.dateFrom}</time>{' '}
							<span className="mx-2 text-[#5ba9fd]">→</span>{' '}
							<time dateTime="2018-10-30">{journeyApps.dateTo}</time>
						</div>
					</div>
				</div>
			</div>

			{/* Item #1 */}
			<div className="is-active group relative flex flex-wrap items-center justify-start md:flex-row md:items-center md:justify-between">
				<ExperienceCard experience={entelectOM} order="order-2 md:order-3" />
				{/* Icon */}
				<div className="order-1 z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[rgba(22,19,35,0.95)] to-[rgba(15,12,28,0.98)] border-2 border-primary-50-950 p-2 shadow-lg md:order-2">
					<Code size={24} className="text-white" />
				</div>
				{/* Card */}
				<div className="order-3 mx-5 hidden w-[calc(100%-4rem)] flex-1 items-center justify-start rounded p-4 md:order-1 md:flex">
					<div className="flex items-center gap-2 rounded-lg bg-[rgba(91,169,253,0.1)] border border-[rgba(91,169,253,0.2)] px-4 py-2">
						<div className="text-sm font-semibold text-white">
							<time dateTime="2018-04-01">{entelectOM.dateFrom}</time>{' '}
							<span className="mx-2 text-[#5ba9fd]">→</span>{' '}
							<time dateTime="2018-10-30">{entelectOM.dateTo}</time>
						</div>
					</div>
				</div>
			</div>

			{/* Item #2 */}
			<div className="is-active group relative flex flex-wrap items-center justify-start md:flex-row md:items-center md:justify-between">
				<div className="order-2 mx-5 hidden w-[calc(100%-4rem)] flex-1 items-center justify-start rounded p-4 md:order-3 md:flex">
					<div className="flex items-center gap-2 rounded-lg bg-[rgba(91,169,253,0.1)] border border-[rgba(91,169,253,0.2)] px-4 py-2">
						<div className="text-sm font-semibold text-white">
							<time dateTime="2018-08-30">{entelectStdBank.dateFrom}</time>{' '}
							<span className="mx-2 text-[#5ba9fd]">→</span>{' '}
							<time dateTime="2020-12-30">{entelectStdBank.dateTo}</time>
						</div>
					</div>
				</div>

				{/* Icon */}
				<div className="order-1 z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[rgba(22,19,35,0.95)] to-[rgba(15,12,28,0.98)] border-2 border-primary-50-950 p-2 shadow-lg md:order-2">
					<Code size={24} className="text-white" />
				</div>
				{/* Card */}
				<ExperienceCard experience={entelectStdBank} order="order-3 md:order-1" />
			</div>

			{/* Item #3 */}
			<div className="is-active group relative flex flex-wrap items-center justify-start md:flex-row md:items-center md:justify-between">
				<ExperienceCard experience={dynexIt} order="order-2 md:order-3" />
				{/* Icon */}
				<div className="order-1 z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[rgba(22,19,35,0.95)] to-[rgba(15,12,28,0.98)] border-2 border-primary-50-950 p-2 shadow-lg md:order-2">
					<Code size={24} className="text-white" />
				</div>
				{/* Card */}
				<div className="order-3 mx-5 hidden w-[calc(100%-4rem)] flex-1 items-center justify-start rounded p-4 md:order-1 md:flex">
					<div className="flex items-center gap-2 rounded-lg bg-[rgba(91,169,253,0.1)] border border-[rgba(91,169,253,0.2)] px-4 py-2">
						<div className="text-sm font-semibold text-white">
							<time dateTime="2018-04-01">{dynexIt.dateFrom}</time>{' '}
							<span className="mx-2 text-[#5ba9fd]">→</span>{' '}
							<time dateTime="2018-10-30">{dynexIt.dateTo}</time>
						</div>
					</div>
				</div>
			</div>

			{/* Item #4 */}

			{/* Icon */}

			{/* Card */}
		</div>
	);
}
