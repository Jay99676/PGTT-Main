# Connecting the website to your own PostgreSQL database

PostgreSQL 18 is already installed and running on this computer, and the website
already works with PostgreSQL. It creates its own tables the first time it
connects, so you don't need to write any SQL.

## 1. Create an empty database (pgAdmin)

1. Open **pgAdmin 4** from the Start menu (it was installed with PostgreSQL).
2. Log in with the password you chose when you installed PostgreSQL.
3. Expand **Servers → PostgreSQL 18**.
4. Right-click **Databases → Create → Database…**, enter the name `prism_platform` and click **Save**.

## 2. Tell the website where the database is

1. Open the `client-platform` folder and open `.env.local` with Notepad.
2. Add this line, replacing `YOUR_PASSWORD` with your PostgreSQL password:

   ```
   DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/prism_platform
   ```

3. Save the file.

If the password contains any of `@ : / ? # %`, each of those characters has to be
written as a code (for example `@` becomes `%40`). Ask Claude how; never paste the
password into a chat.

## 3. Restart the website

Ask Claude to restart the website (or stop `npm run dev` and start it again).
Settings in `.env.local` are only read when the website starts.

## Seeing your data

In pgAdmin: **prism_platform → Schemas → public → Tables**. Right-click a table →
**View/Edit Data → All Rows**. You can also run your own SQL with the **Query Tool**.

| Table | What it holds |
|---|---|
| `users` | Client and owner accounts (passwords are stored only as secure hashes) |
| `sessions` | Who is logged in |
| `project_requests` | Everything sent through the **Start a project** form |
| `waitlist` | Emails from the AI tools "coming soon" page |
| `quotes`, `chat_messages` | For the AI tools (switched off for now) |
| `rate_limits` | Protection against spam and password guessing |

## Good to know

- Accounts from the site's old built-in database don't carry over: sign up again
  with your admin email, then open http://localhost:3000/admin/requests.
- A database on your computer only works while the site runs on your computer. When
  the site goes live on the internet, use a hosted PostgreSQL (for example Supabase:
  Project → Connect → "Transaction pooler" connection string) in `DATABASE_URL`
  instead. No code changes are needed.
- Without `DATABASE_URL`, the site uses a small built-in database stored in
  `data/pglite`.
