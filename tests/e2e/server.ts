import { readFile, stat } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const port = Number(process.env.PORT ?? 4317);
const host = `127.0.0.1:${port}`;
const clientDir = path.resolve('.svelte-kit/aws');
const contactEmail = 'owner@example.com';

const sentEmails: Record<string, string>[] = [];

// The AWS SDK sends SSM and SES requests here.
const aws = createServer(async (req, res) => {
	const body = JSON.parse((await readBody(req)).toString() || '{}');
	const reply = (status: number, value: object) =>
		res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(value));

	if (req.headers['x-amz-target'] === 'AmazonSSM.GetParameter') {
		const valid = body.Name === '/e2e/turnstile' && body.WithDecryption === true;
		return valid ? reply(200, { Parameter: { Value: 'e2e-secret' } }) : reply(400, {});
	}
	if (req.url === '/v2/email/outbound-emails') {
		const data = JSON.parse(body.Content.Template.TemplateData);
		const valid =
			body.FromEmailAddress === contactEmail &&
			body.Destination.ToAddresses.join() === contactEmail &&
			body.ReplyToAddresses.join() === data.email &&
			body.Content.Template.TemplateName === 'e2e-template';
		if (!valid || data.email === 'api-failure@example.com') {
			return reply(400, { message: 'Rejected by the e2e server' });
		}
		sentEmails.push(data);
		return reply(200, { MessageId: 'e2e' });
	}
	return reply(404, { message: `Unexpected AWS request: ${req.url}` });
});
await new Promise<void>((resolve) => aws.listen(0, '127.0.0.1', resolve));

Object.assign(process.env, {
	AWS_ENDPOINT_URL: `http://127.0.0.1:${(aws.address() as AddressInfo).port}`,
	AWS_REGION: 'af-south-1',
	AWS_ACCESS_KEY_ID: 'e2e',
	AWS_SECRET_ACCESS_KEY: 'e2e',
	CONTACT_EMAIL: contactEmail,
	EMAIL_TEMPLATE: 'e2e-template',
	TURNSTILE_SECRET_PARAMETER: '/e2e/turnstile'
});
delete process.env.AWS_PROFILE;
delete process.env.AWS_SESSION_TOKEN;

globalThis.fetch = async (input, init) => {
	const url = input instanceof Request ? input.url : String(input);
	if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
		const body = JSON.parse(String(init?.body ?? '{}'));
		const success = body.secret === 'e2e-secret' && body.response === 'e2e-pass';
		return Response.json({
			success,
			'error-codes': success ? [] : ['invalid-input-response']
		});
	}
	throw new Error(`Blocked outbound request in e2e: ${url}`);
};

interface ResponseMetadata {
	statusCode: number;
	headers: Record<string, string>;
	cookies?: string[];
}

// Lambda provides this global for streamed responses.
Object.assign(globalThis, {
	awslambda: {
		streamifyResponse: (handler: unknown) => handler,
		HttpResponseStream: {
			from(res: ServerResponse, { statusCode, headers, cookies }: ResponseMetadata) {
				res.writeHead(statusCode, { ...headers, ...(cookies && { 'set-cookie': cookies }) });
				return res;
			}
		}
	}
});

const { handler } = await import(pathToFileURL(path.resolve('dist/server/index.mjs')).href);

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
	// The handler sees an HTTPS URL, so match the origin CloudFront sends or CSRF checks fail.
	if (headers.origin === `http://${host}`) headers.origin = `https://${host}`;
	return {
		version: '2.0',
		rawPath: url.pathname,
		rawQueryString: url.search.slice(1),
		headers: { ...headers, 'x-forwarded-host': host },
		requestContext: { http: { method: req.method ?? 'GET', sourceIp: '127.0.0.1' } },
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
		await handler(toLambdaEvent(req, url, await readBody(req)), res, {});
	} catch (error) {
		console.error(error);
		res.writeHead(500).end('Lambda handler failed');
	}
}).listen(port, '127.0.0.1', () => console.log(`e2e server on http://${host}`));
