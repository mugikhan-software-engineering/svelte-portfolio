import { readFile, stat } from 'node:fs/promises';
import { createServer, type IncomingMessage } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const port = Number(process.env.PORT ?? 4317);
const host = `127.0.0.1:${port}`;
const out = path.resolve('.svelte-kit/svelte-kit-sst');
const clientDir = path.join(out, 'client');
const emailApi = 'https://email-api.test';

process.env.SST_RESOURCE_App = JSON.stringify({ name: 'svelte-portfolio', stage: 'e2e' });
process.env.SST_RESOURCE_api = JSON.stringify({ url: emailApi });
process.env.SST_RESOURCE_CLOUDFLARE_SECRET_KEY = JSON.stringify({ value: 'e2e-secret' });

const sentEmails: Record<string, string>[] = [];

globalThis.fetch = async (input, init) => {
	const url = input instanceof Request ? input.url : String(input);
	const body = JSON.parse(String(init?.body ?? '{}'));

	if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
		const success = body.secret === 'e2e-secret' && body.response === 'e2e-pass';
		return Response.json({
			success,
			'error-codes': success ? [] : ['invalid-input-response']
		});
	}
	if (url === `${emailApi}/send-email`) {
		if (body.email === 'api-failure@example.com') {
			return Response.json(
				{ success: false, message: 'Your email failed to send!' },
				{ status: 400 }
			);
		}
		sentEmails.push(body);
		return Response.json({ success: true, message: 'Your email has been sent!' });
	}
	throw new Error(`Blocked outbound request in e2e: ${url}`);
};

const { handler } = await import(
	pathToFileURL(path.join(out, 'server/lambda-handler/index.js')).href
);

const contentTypes: Record<string, string> = {
	'.css': 'text/css',
	'.ico': 'image/x-icon',
	'.js': 'text/javascript',
	'.json': 'application/json',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.txt': 'text/plain',
	'.webmanifest': 'application/manifest+json',
	'.webp': 'image/webp',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2'
};

async function readStatic(pathname: string) {
	const file = path.join(clientDir, path.normalize(decodeURIComponent(pathname)));
	if (!file.startsWith(clientDir + path.sep)) return;
	const info = await stat(file).catch(() => undefined);
	if (!info?.isFile()) return;
	return {
		body: await readFile(file),
		type: contentTypes[path.extname(file)] ?? 'application/octet-stream'
	};
}

async function readBody(req: IncomingMessage) {
	const chunks: Buffer[] = [];
	for await (const chunk of req) chunks.push(chunk);
	return Buffer.concat(chunks);
}

function toLambdaEvent(req: IncomingMessage, url: URL, body: Buffer) {
	const headers = Object.fromEntries(
		Object.entries(req.headers).map(([key, value]) => [key, String(value)])
	);
	// The handler assumes HTTPS, so match the origin CloudFront sends or CSRF checks fail.
	if (headers.origin === `http://${host}`) headers.origin = `https://${host}`;
	return {
		version: '2.0',
		rawPath: url.pathname,
		rawQueryString: url.search.slice(1),
		headers: { ...headers, 'x-forwarded-host': host },
		requestContext: { http: { method: req.method, sourceIp: '127.0.0.1' } },
		body: body.toString('base64'),
		isBase64Encoded: true
	};
}

createServer(async (req, res) => {
	try {
		const url = new URL(req.url ?? '/', `http://${host}`);
		if (url.pathname === '/__e2e/emails') {
			res.setHeader('content-type', 'application/json').end(JSON.stringify(sentEmails));
			return;
		}
		const asset = await readStatic(url.pathname);
		if (asset) {
			res.setHeader('content-type', asset.type).end(asset.body);
			return;
		}
		const result = await handler(toLambdaEvent(req, url, await readBody(req)));
		res.writeHead(result.statusCode, result.headers);
		res.end(Buffer.from(result.body ?? '', result.isBase64Encoded ? 'base64' : 'utf8'));
	} catch (error) {
		console.error(error);
		res.writeHead(500).end('Lambda handler failed');
	}
}).listen(port, '127.0.0.1', () => console.log(`e2e server on http://${host}`));
