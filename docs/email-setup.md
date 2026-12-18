# Email setup: get "Start a project" enquiries by email

Every enquiry from the **Start a project** form is saved in the database **and** emailed to the
company inbox (`business@prismglobal.in`, set in `src/config/site.ts`). The customer only sees an
error if both fail, so enquiries are not lost while the site has no database.

Email needs a mailbox the website can send from. Put these settings in `.env.local` on your computer,
or in the "Environment variables" page of your hosting provider:

| Setting | What to put |
| --- | --- |
| `SMTP_HOST` | Your email provider's sending server (table below) |
| `SMTP_PORT` | `587` (or `465` if your provider says "SSL") |
| `SMTP_USER` | The mailbox the site sends from, e.g. `website@prismglobal.in` |
| `SMTP_PASS` | That mailbox's **app password** (not your normal login password) |
| `SMTP_FROM` | Optional: sender address if different from `SMTP_USER` |
| `ENQUIRY_TO` | Optional: send enquiries somewhere other than the contact email |

Common providers:

| Provider | `SMTP_HOST` | Notes |
| --- | --- | --- |
| Microsoft 365 / Outlook | `smtp.office365.com` | An admin must turn on "Authenticated SMTP" for the mailbox |
| Google Workspace / Gmail | `smtp.gmail.com` | Needs 2-step verification and an app password |
| Zoho Mail | `smtp.zoho.in` | Use an app-specific password |

Tips:

- Use a separate mailbox (e.g. `website@…`) rather than a person's own, so nobody's password is shared.
- The email's **Reply** goes straight to the customer.
- After changing settings, restart the site (`npm run dev`, or redeploy on the host).
- Test by sending yourself a request at `/start-a-project`.

The GitHub Pages team preview has no server, so its forms never send email.
