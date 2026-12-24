import * as NodeServices from '@effect/platform-node/NodeServices';
import { make } from '@alchemy.run/frontend-frameworks/tanstack-start';
import * as Effect from 'effect/Effect';

// Runs the build that `alchemy deploy` runs, so the e2e tests use the same Lambda bundle.
const build = Effect.gen(function* () {
	const framework = yield* make({
		root: process.cwd(),
		target: '@alchemy.run/frontend-frameworks/tanstack-start/aws'
	});
	const output = yield* framework.build({ root: process.cwd() });
	console.log(`Client: ${output.clientDirectory}\nServer: ${output.distDirectory}/server`);
});

await Effect.runPromise(build.pipe(Effect.provide(NodeServices.layer)));
