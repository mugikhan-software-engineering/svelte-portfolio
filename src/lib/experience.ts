interface Month {
	iso: string;
	label: string;
}

export interface Experience {
	company: string;
	position: string;
	description: string;
	from: Month;
	to?: Month;
	tech: string[];
}

export const experiences: Experience[] = [
	{
		company: 'Bash (TFG)',
		position: 'Senior Software Engineer',
		description:
			'Building the till, kiosk and store-associate apps in Flutter, with the NestJS backend-for-frontend layer and the Go services behind them. Led in-store payments, a complete rewrite of the sale journey, and the Flutter framework upgrade. Helped define the testing standards, set up CI/CD pipelines, and mentor junior engineers.',
		from: { iso: '2025-01', label: 'January 2025' },
		tech: ['Flutter', 'Dart', 'NestJS', 'TypeScript', 'Go', 'Patrol', 'Claude Code', 'Cursor']
	},
	{
		company: 'JourneyApps (PowerSync)',
		position: 'Product Engineer',
		description:
			'Maintained and improved the client SDKs of a sync engine that connects backend databases to SQLite. Worked across the Flutter, React Native, Web and Kotlin Multiplatform SDKs, and optimized the PowerSync Flutter plugin. Wrote technical proposals and blog posts about local storage.',
		from: { iso: '2024-03', label: 'March 2024' },
		to: { iso: '2024-12', label: 'December 2024' },
		tech: ['Flutter', 'React Native', 'Kotlin Multiplatform', 'JavaScript', 'SQLite']
	},
	{
		company: 'Entelect, for Old Mutual and Standard Bank',
		position: 'Intermediate and Senior Software Engineer',
		description:
			'For Old Mutual, developed the SMEgo platform in Flutter and Java, refactored legacy code, and introduced unit testing and development standards. For Standard Bank, built features for the business banking app on iOS and Android with Backbase. Mentored developers on both projects, and completed the AWS Certified Cloud Practitioner certification.',
		from: { iso: '2021-01', label: 'January 2021' },
		to: { iso: '2024-02', label: 'February 2024' },
		tech: ['Flutter', 'Java', 'Swift', 'Kotlin', 'Backbase', 'Jira', 'Confluence']
	},
	{
		company: 'Dynex.IT',
		position: 'Software Engineer',
		description:
			'Developed and deployed the company website, and helped build mobile apps in Ionic and Flutter. Connected the apps to REST APIs and to Google services such as Maps. Automated releases from GitHub to the Google Play Store.',
		from: { iso: '2018-10', label: 'October 2018' },
		to: { iso: '2020-12', label: 'December 2020' },
		tech: ['Flutter', 'Ionic', 'JavaScript', 'REST APIs', 'Google Maps']
	}
];
