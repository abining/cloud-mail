import app from '../hono/hono';
import gotifyService from '../service/gotify-service';

app.get('/test/gotify', async (c) => {
	const testEmail = {
		emailId: 9999,
		toEmail: 'test-recipient@example.com',
		sendEmail: 'test-sender@example.com',
		name: 'Gotify Tester',
		subject: 'Gotify Integration Test Mail',
		text: 'Hello! This is a test push notification validating the Gotify channel integration.',
		content: '<p>Hello! This is a test push notification validating the Gotify channel integration.</p>',
		code: '888888'
	};
	await gotifyService.sendEmailToGotify(c, testEmail);
	return c.text('Gotify push triggered successfully! Please check your Gotify app.');
});
