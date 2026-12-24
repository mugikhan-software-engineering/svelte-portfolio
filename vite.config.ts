import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import sstAdapter from './adapter/index.ts';

export default defineConfig({
	plugins: [tailwindcss(), enhancedImages(), sveltekit({ adapter: sstAdapter() })]
});
