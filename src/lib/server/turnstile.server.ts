import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';

let secret: Promise<string> | undefined;

async function loadSecret() {
	const { Parameter } = await new SSMClient().send(
		new GetParameterCommand({
			Name: process.env.TURNSTILE_SECRET_PARAMETER,
			WithDecryption: true
		})
	);
	if (!Parameter?.Value) throw new Error('The Turnstile secret is empty.');
	return Parameter.Value;
}

function getSecret() {
	secret ??= loadSecret().catch((error) => {
		// Do not cache a failure for the life of the Lambda.
		secret = undefined;
		throw error;
	});
	return secret;
}

export async function isValidToken(token: string) {
	const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ response: token, secret: await getSecret() })
	});
	const { success }: { success: boolean } = await response.json();
	return success;
}
