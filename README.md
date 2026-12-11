# Jason Carter — Professional Technology Portfolio & Collaboration Platform

A responsive full-stack portfolio and collaboration platform with a polished blue enterprise technology visual system, clear calls to action, accessible interactive states, and a clean sidebar/dashboard information architecture. It uses the supplied Jason Carter profile and headline.

## Included
- Responsive professional portfolio with overview, profile, six-member team, practical AI interests, startup vision, emerging-talent goals, partnerships, leadership philosophy, and contact sections.
- Community discussion feed (members must sign in and verify email to publish).
- Account registration, password hashing, email verification flow, session cookies, and optional Google OAuth.
- Private member-to-member message API and Socket.IO event foundation.
- Follow/unfollow API.
- Contact inquiry storage and optional SMTP notification.
- Admin-only overview and member-list API routes.
- Visit/exit event logging (hashed IP, no raw IP stored).
- SQLite persistence for users, posts, messages, follows, visits, and contact inquiries.

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and set a strong `SESSION_SECRET`.
3. Set `ADMIN_EMAIL` to the email address that should receive administrator privileges.
4. Configure SMTP if you want email verification and contact notifications to actually send.
5. Optionally configure Google OAuth credentials and set the OAuth redirect URI to `https://YOUR_HOST/auth/google/callback`.
6. Run:
   ```bash
   npm install
   npm start
   ```
7. Open `http://localhost:3000`.

## Deployment
Deploy this folder to a Node.js host (for example a Replit Node.js deployment). Set all environment variables in the host's Secrets/Environment panel. The host must support a persistent disk for SQLite. If it does not, switch the database layer to a managed PostgreSQL service before production. Set `APP_URL` to the public HTTPS URL. Use HTTPS in production.

## Important production work before inviting real members
- Replace SQLite with managed PostgreSQL for multi-instance/scalable hosting; ensure persistent storage if SQLite remains.
- Configure a strong secret, SMTP provider, Google OAuth consent screen and authorized redirect URI.
- Add CSRF protection, account recovery, email-change verification, moderation/reporting, abuse controls, retention policy, and privacy/terms pages.
- Add authenticated member directory/profile UI and full chat UI; the backend messaging endpoints are foundations, not a finished inbox experience.
- Socket.IO currently provides an event hook but needs authenticated session middleware to associate sockets with users before relying on real-time private delivery.
- Add admin UI and audit logs. Admin API is protected by the `ADMIN_EMAIL`-assigned role; do not expose credentials.
- Set up domain, analytics/search-console ownership, sitemap.xml, robots.txt, backups, monitoring, and transactional email deliverability.

## Honest feature status
The portfolio and responsive design are implemented. The server routes and persistence are scaffolded. Google OAuth, SMTP delivery, admin access, and live deployment require your own provider credentials and hosting configuration. Visitor analytics are event logs, not a promise to reveal a visitor's Gmail address; private personal data should never be collected without clear consent. No site can reliably send an email merely because a visitor closes a browser tab; use consent-based notifications and server-side events instead.


### Optional background music
The site includes an opt-in, original synthesized ambient instrumental using the browser Web Audio API. Visitors must press Play; it never autoplays. The floating control includes pause and volume controls. No third-party recording or audio download is required.
