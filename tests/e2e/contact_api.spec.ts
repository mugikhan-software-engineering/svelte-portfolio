import type { APIRequestContext } from '@playwright/test';
import { expect, test } from './fixtures';

const valid = {
	name: 'Test Person',
	email: 'api@example.com',
	service: 'Other',
	message: 'I would like a new website for my business.',
	token: 'e2e-pass'
};

const sameOrigin = { 'sec-fetch-site': 'same-origin' };

const post = (request: APIRequestContext, data: unknown, headers: Record<string, string> = {}) =>
	request.post('/api/contact', {
		headers: { 'content-type': 'application/json', ...sameOrigin, ...headers },
		data: typeof data === 'string' ? Buffer.from(data) : (data as object)
	});

const emailsFrom = async (request: APIRequestContext, email: string) => {
	const emails: { email: string }[] = await (await request.get('/__e2e/emails')).json();
	return emails.filter((sent) => sent.email === email);
};

const { name: _, ...withoutName } = valid;

const invalidBodies: Record<string, unknown> = {
	'a missing field': withoutName,
	'an unknown field': { ...valid, isAdmin: true },
	'an object in place of text': { ...valid, email: { $ne: null } },
	'an array in place of text': { ...valid, message: [valid.message] },
	'a blank name': { ...valid, name: '   ' },
	'a line break in the name': { ...valid, name: 'Test\r\nBcc: victim@example.com' },
	'a null byte in the message': { ...valid, message: `${valid.message}\0` },
	'two email addresses': { ...valid, email: 'a@example.com,b@example.com' },
	'extra headers in the email': { ...valid, email: 'a@example.com\r\nBcc: b@example.com' },
	'a mailto query in the email': { ...valid, email: 'a?bcc=b@example.com' },
	'an unlisted service': { ...valid, service: 'Free money' },
	'a short message': { ...valid, message: 'Too short' },
	'a long message': { ...valid, message: 'a'.repeat(1001) },
	'a missing CAPTCHA token': { ...valid, token: '' },
	'a JSON array': [valid],
	null: 'null',
	'broken JSON': '{"name":',
	'an empty body': ''
};

for (const [name, body] of Object.entries(invalidBodies)) {
	test(`the server rejects ${name}`, async ({ request }) => {
		const response = await post(request, body);
		expect(response.status()).toBe(422);
		expect(await response.json()).toMatchObject({ success: false });
	});
}

test('the server rejects a failed CAPTCHA', async ({ request }) => {
	const email = 'bad-token@example.com';
	const response = await post(request, { ...valid, email, token: 'e2e-fail' });
	expect(response.status()).toBe(401);
	expect(await emailsFrom(request, email)).toEqual([]);
});

test('the server rejects an oversized body', async ({ request }) => {
	const response = await post(request, { ...valid, padding: 'a'.repeat(20_000) });
	expect(response.status()).toBe(413);
});

test('the server rejects a plain form post', async ({ request }) => {
	const response = await request.post('/api/contact', { headers: sameOrigin, form: valid });
	expect(response.status()).toBe(415);
});

for (const [name, headers] of Object.entries({
	'another site': { 'sec-fetch-site': 'cross-site' },
	'a subdomain': { 'sec-fetch-site': 'same-site' }
})) {
	test(`the server rejects a request from ${name}`, async ({ request }) => {
		const email = 'cross-site@example.com';
		expect((await post(request, { ...valid, email }, headers)).status()).toBe(403);
		expect(await emailsFrom(request, email)).toEqual([]);
	});
}

test('the server rejects a request without an origin', async ({ request }) => {
	expect((await request.post('/api/contact', { data: valid })).status()).toBe(403);
});

test('the server trims and accepts a valid request', async ({ request }, { project }) => {
	const email = `api-${project.name}-${Date.now()}@example.com`;
	const response = await post(request, { ...valid, name: '  Zoë O’Brien 👋  ', email });
	expect(response.status()).toBe(200);
	expect(await emailsFrom(request, email)).toMatchObject([{ name: 'Zoë O’Brien 👋' }]);
});
