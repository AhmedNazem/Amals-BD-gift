# Customer enquiries

Visitors no longer sign in or send messages through the site (11 December 2026, see [SECURITY-PLAN.md](SECURITY-PLAN.md)).
Each painting shows its sizes and price, then the artist's own contact links: email and WhatsApp, with the chosen
size and price written into the message. Set those links in the dashboard under Gallery details.

The visitor sign-in routes (`customer/code`, `customer/verify`, `customer/session`, `customer/logout`,
`customer/enquiries`) are gone from the API. The Enquiries page in the dashboard and its two routes
(`admin/enquiries`) were retired the same day. Messages received before then stay in the three customer tables,
unread by anything, until a later migration removes the tables.
