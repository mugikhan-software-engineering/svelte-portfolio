interface Month {
	iso: string;
	label: string;
}

export interface Experience {
	company: string;
	client?: string;
	position: string;
	description: string;
	from: Month;
	to?: Month;
	tech: string[];
}

export const experiences: Experience[] = [
	{
		company: 'JourneyApps',
		position: 'Product Engineer',
		description:
			'Building cross-platform sync SDKs for Flutter, React Native, Web, and Kotlin Multiplatform. Optimized PowerSync Flutter plugin performance and authored technical proposals and blog posts on local storage solutions.',
		from: { iso: '2024-03', label: 'March 2024' },
		tech: ['Flutter', 'SQLite', 'React Native', 'TypeScript', 'JavaScript', 'Wasm']
	},
	{
		company: 'Entelect',
		client: 'Old Mutual',
		position: 'Intermediate Software Engineer',
		description:
			'Developed SMEgo platform using Flutter and Dart. Refactored legacy codebase to improve maintainability and performance, working with Java backends and AWS infrastructure.',
		from: { iso: '2023-06', label: 'June 2023' },
		to: { iso: '2024-02', label: 'February 2024' },
		tech: ['Flutter', 'Dart', 'Java', 'Postgres', 'AWS', 'Jira', 'Confluence']
	},
	{
		company: 'Entelect',
		client: 'Standard Bank',
		position: 'Software Engineer',
		description:
			'Built business banking mobile applications for iOS and Android using Backbase framework. Developed native features in Swift and Kotlin, delivering cross-platform solutions for enterprise banking clients.',
		from: { iso: '2021-08', label: 'August 2021' },
		to: { iso: '2023-01', label: 'January 2023' },
		tech: ['Android', 'iOS', 'Swift', 'Kotlin', 'Backbase', 'Jira', 'Confluence']
	},
	{
		company: 'Dynex.IT',
		position: 'Software Engineer',
		description:
			'Developed Flutter mobile applications with backend integration. Designed REST APIs and implemented CI/CD pipelines. Built interactive 3D visualizations using Three.js for web platforms.',
		from: { iso: '2018-10', label: 'October 2018' },
		to: { iso: '2020-12', label: 'December 2020' },
		tech: ['Flutter', 'Dart', 'JavaScript', 'Three.js', 'Postgres', 'AWS']
	}
];
