import { createFileRoute } from '@tanstack/react-router';
import { handleContact } from '#lib/server/contact.server.ts';

export const Route = createFileRoute('/api/contact')({
	server: { handlers: { POST: ({ request }) => handleContact(request) } }
});
