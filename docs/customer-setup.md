# Customer enquiries

Apply the checked-in database migrations with `npm run db:migrate`. The three customer tables store short-lived sign-in challenges, revocable sessions, and enquiries. The gallery still opens without signing in. A customer verifies their email when they want to write to the artist. The artist reads and marks messages in the private owner inbox.

## Local preview

Use the repository's existing PostgreSQL, Mailpit, frontend and API setup. With the loopback `SITE_URL`, customer messages go to the loopback SMTP listener on `SMTP_PORT` (1025 by default). Enter a test address such as `visitor@example.test` in the enquiry form, then open the [Mailpit inbox](http://127.0.0.1:8025) and use the six-digit code from the latest message. Submit an enquiry and sign into the owner dashboard to read it.

## Production email

Set the server's `SITE_URL` to the HTTPS gallery origin. Provide `RESEND_API_KEY` in the NestJS server's secret store and set `MAIL_FROM` to an address in a domain verified by Resend. The API uses the Resend SMTP service on port 465 with TLS. Keep the repository's owner verification SMTP settings configured as described in SETUP.md. [Resend SMTP setup](https://resend.com/docs/send-with-smtp)

Customer codes expire after ten minutes. A code permits five verification attempts. Requesting another code replaces the previous one and requires a one-minute wait. Each address can receive up to five codes per hour. Browser sessions last fourteen days and signing out revokes the session in PostgreSQL.

The enquiry saves the title, selected size, price and currency from the published artwork at submission. A later price edit or withdrawal preserves the artist's correspondence. The artist can reply to the verified sender address through their own mail app. Back up the enquiry table with the rest of the private database. Production email delivery needs a configured sending domain and a real delivery check.
