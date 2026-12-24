import { defineConfig, devices } from '@playwright/test';

const port = 4317;

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	workers: process.env.CI ? '100%' : undefined,
	reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
	snapshotPathTemplate: '{testDir}/snapshots/{arg}-{projectName}{ext}',
	expect: {
		toHaveScreenshot: {
			animations: 'disabled',
			maxDiffPixelRatio: 0.002,
			pathTemplate: '{testDir}/screenshots/{platform}/{arg}-{projectName}{ext}'
		}
	},
	use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'mobile', use: { ...devices['Pixel 7'] } }
	],
	webServer: {
		command: 'node tests/e2e/server.ts',
		env: { PORT: String(port) },
		url: `http://127.0.0.1:${port}/robots.txt`
	}
});
