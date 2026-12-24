import { cpSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import type { Adapter } from '@sveltejs/kit';

// svelte-kit-sst does not support SvelteKit 3. Keep its output layout, because
// the sst.aws.SvelteKit component reads these exact paths.
const out = path.resolve('.svelte-kit/svelte-kit-sst');

export default function sstAdapter(): Adapter {
	return {
		name: 'sst-lambda',
		adapt(builder) {
			if (builder.prerendered.paths.length > 0) {
				throw new Error('The SST adapter does not serve prerendered pages.');
			}
			rmSync(out, { recursive: true, force: true });
			mkdirSync(path.join(out, 'prerendered'), { recursive: true });
			builder.writeClient(path.join(out, 'client'));
			builder.writeServer(path.join(out, 'server'));
			builder.generateServerInstance(path.join(out, 'server/server.js'), {
				serverDirectory: path.join(out, 'server')
			});
			cpSync(path.resolve('adapter/handler.js'), path.join(out, 'server/lambda-handler/index.js'));
		}
	};
}
