import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { readFile } from 'fs/promises';
import { defineConfig, type Plugin } from 'vitest/config';

function packagePluginFactory(file: 'pkg' | 'pkg-lock'): Plugin {
	const pluginName = file === 'pkg' ? 'packageJson' : 'packageLockJson';
	const fileName = file === 'pkg' ? 'package.json' : 'package-lock.json';
	return {
		name: pluginName,
		resolveId: {
			order: 'pre',
			handler(source, importer, options) {
				if (source === pluginName) {
					return source;
				}
				return null;
			},
		},
		load: {
			order: 'pre',
			async handler(id, options) {
				if (id === pluginName) {
					return `export default ${await readFile(`./${fileName}`, { encoding: 'utf-8' })}`;
				}
				return null;
			},
		}
	};
}

export default defineConfig({
	plugins: [
		sveltekit({
			// Consult https://kit.svelte.dev/docs/integrations#preprocessors
			// for more information about preprocessors
			preprocess: vitePreprocess(),

			// adapter-auto only supports some environments, see https://kit.svelte.dev/docs/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://kit.svelte.dev/docs/adapters for more information about adapters.
			adapter: adapter({ fallback: 'index.html' }),
			paths: { base: '/wjfe-dataview' },
			files: { appTemplate: 'src/index.html' }
		}),
		packagePluginFactory('pkg'),
		packagePluginFactory('pkg-lock'),
		svelteTesting()
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}', 'src/**/*.{test,spec}.svelte.{js,ts}'],
		environment: 'jsdom',
		globals: true
	}
});
