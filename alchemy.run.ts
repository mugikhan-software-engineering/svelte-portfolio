import * as AWS from '@alchemy.run/aws';
import * as Alchemy from 'alchemy';
import * as Config from 'effect/Config';
import * as Effect from 'effect/Effect';

const contactEmail = 'mugikhan@gmail.com';
const emailTemplate = 'PortfolioRequest2026';

const domains: Record<string, { name: string; redirects?: string[] }> = {
	prod: { name: 'mugikhan.com', redirects: ['www.mugikhan.com'] },
	new: { name: 'new.mugikhan.com' }
};

export default Alchemy.Stack(
	'svelte-portfolio',
	{ providers: AWS.providers(), state: AWS.state() },
	Effect.gen(function* () {
		const { stage } = yield* Alchemy.Stack;

		// Alchemy does not load Redacted env values into a prebuilt server, so the app reads this itself.
		const turnstileSecret = yield* AWS.SSM.Parameter('TurnstileSecret', {
			type: 'SecureString',
			value: yield* Config.Redacted('CLOUDFLARE_SECRET_KEY')
		});

		const site = yield* AWS.Website.TanStackStart('Site', {
			server: 'function',
			domain: domains[stage],
			// Pages from the old server need the old files until the new server is live.
			// The CDN's file list lags behind a deploy, so send these folders straight to S3.
			assets: { purge: false, routes: ['/_app', '/assets'] },
			env: {
				CONTACT_EMAIL: contactEmail,
				EMAIL_TEMPLATE: emailTemplate,
				TURNSTILE_SECRET_PARAMETER: turnstileSecret.parameterName
			}
		});

		if (site.server) {
			yield* site.server.bind`ContactForm`({
				policyStatements: [
					{
						Effect: 'Allow',
						Action: ['ssm:GetParameter'],
						Resource: [turnstileSecret.parameterArn]
					},
					{
						// The SES identity and template already exist outside this stack.
						Effect: 'Allow',
						Action: ['ses:SendEmail', 'ses:SendTemplatedEmail'],
						Resource: [
							`arn:aws:ses:*:*:identity/${contactEmail}`,
							`arn:aws:ses:*:*:template/${emailTemplate}`,
							'arn:aws:ses:*:*:configuration-set/*'
						]
					}
				]
			});
		}

		return { url: site.url };
	})
);
