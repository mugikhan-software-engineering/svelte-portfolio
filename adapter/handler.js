// @ts-expect-error The build generates this module.
import { server } from '../server.js';

await server.init({ env: process.env });

/**
 * Serves a Lambda function URL event.
 * @type {import('aws-lambda').Handler<import('aws-lambda').APIGatewayProxyEventV2, import('aws-lambda').APIGatewayProxyStructuredResultV2>}
 */
export async function handler(event) {
	const { method, sourceIp } = event.requestContext.http;
	const headers = new Headers();
	for (const [name, value] of Object.entries(event.headers)) {
		if (value !== undefined) headers.set(name, value);
	}
	if (event.cookies?.length) headers.set('cookie', event.cookies.join('; '));

	// CloudFront replaces Host with the function URL, so restore the public host.
	const host = headers.get('x-forwarded-host') ?? headers.get('host');
	if (host) headers.set('host', host);

	const query = event.rawQueryString ? `?${event.rawQueryString}` : '';
	const hasBody = event.body !== undefined && method !== 'GET' && method !== 'HEAD';
	const request = new Request(`https://${host}${event.rawPath}${query}`, {
		method,
		headers,
		body: hasBody ? Buffer.from(event.body ?? '', event.isBase64Encoded ? 'base64' : 'utf8') : null
	});

	/** @type {Response} */
	const response = await server.respond(request, { getClientAddress: () => sourceIp });
	const cookies = response.headers.getSetCookie();
	response.headers.delete('set-cookie');

	return {
		statusCode: response.status,
		headers: Object.fromEntries(response.headers),
		cookies,
		body: Buffer.from(await response.arrayBuffer()).toString('base64'),
		isBase64Encoded: true
	};
}
