import settingService from './setting-service';
import jwtUtils from '../utils/jwt-utils';
import domainUtils from "../utils/domain-uitls";
import emailUtils from '../utils/email-utils';

const gotifyService = {

	async sendEmailToGotify(c, email) {

		const { gotifyToken, gotifyUrl, gotifyPriority, customDomain } = await settingService.query(c);

		if (!gotifyUrl || !gotifyToken) {
			return;
		}

		const jwtToken = await jwtUtils.generateToken(c, { emailId: email.emailId });

		const webAppUrl = customDomain ? `${domainUtils.toOssDomain(customDomain)}/api/telegram/getEmail/${jwtToken}` : 'https://www.cloudflare.com/404';

		const emailText = emailUtils.formatText(email.text) || emailUtils.htmlToText(email.content);

		const title = email.subject || 'New Email';
		const message = `From: ${email.name || ''} <${email.sendEmail || ''}>\nTo: ${email.toEmail || ''}\n\n${emailText}`;

		try {
			// Normalize gotify URL: remove trailing slashes
			const baseUrl = gotifyUrl.replace(/\/+$/, "");
			const res = await fetch(`${baseUrl}/message?token=${gotifyToken}`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					title: title,
					message: message,
					priority: gotifyPriority ?? 5,
					extras: {
						"client::notification": {
							"click": {
								"url": webAppUrl
							}
						}
					}
				})
			});
			if (!res.ok) {
				console.error(`转发 Gotify 失败 status: ${res.status} response: ${await res.text()}`);
			}
		} catch (e) {
			console.error(`转发 Gotify 失败:`, e.message);
		}

	}

}

export default gotifyService;
