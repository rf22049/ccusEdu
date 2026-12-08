# CCUS Edu

Next.js recreation of the CCUS Edu Laravel site's learning experience.

## Run locally

```bash
npm install
npm run admin:setup
```

`npm run admin:setup` creates `.env.local` with a generated `admin` username,
a one-time password, and a one-time recovery key printed in the terminal. Store
both secrets securely; only their hashes are written to `.env.local`. Create a
MySQL database named `ccusedu` in XAMPP's phpMyAdmin, then add a MySQL
connection string to `.env.local` before starting the app:

```env
DATABASE_URL=mysql://USER:PASSWORD@127.0.0.1:3306/ccusedu
```

For a local XAMPP installation with its default root account, use
`mysql://root:@127.0.0.1:3306/ccusedu` for development only. Use a dedicated
database user with a strong password elsewhere; URL-encode special characters
in credentials. The database user must be allowed to create tables. MySQL 8.0+
or MariaDB 10.2+ is required. The first server request creates the schema and
seeds the initial site content. Analytics events older than 90 days are pruned.
Do not commit `.env.local`.

Then start the app:

```bash
npm run dev
```

For production, set `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, and
`ADMIN_RECOVERY_KEY_HASH` in the hosting provider's environment settings. Copy
the generated hashes from `.env.local`; never copy the one-time password or
recovery key into environment variables or source control. Configure the same
MySQL database for every deployment instance so content, files, sessions, and
engagement events are shared. Use a MySQL host reachable from Vercel; a local
XAMPP database is only available to your development machine. Production
connections use TLS by default. If a database provider explicitly does not
support TLS, `?ssl-mode=DISABLED` can opt out (use only over a trusted private
network; do not send database credentials over an untrusted connection).
Otherwise, keep TLS enabled and follow the provider's SSL requirements. Admin
sessions expire after eight hours and are revoked on logout.

For an existing deployment, run `npm run admin:recovery` once to generate a
new recovery key and update its hash in `.env.local`. Add the new
`ADMIN_RECOVERY_KEY_HASH` to the hosting provider and redeploy before using
`/admin/forgot-password`. Keep the plaintext recovery key outside source
control, share it only with the trusted site operator, and rotate it by running
the command again if it is exposed. A successful reset stores the new password
hash in the shared MySQL database and revokes all active Admin sessions.

The admin area is at `/admin`. It requires the generated credentials and a
configured database. Admin content writes, resets, file uploads, analytics, and
session management are checked on the server. Answer-choice randomization is
configured by the admin from the question bank; learners cannot change it.
Uploaded PDF, PPT/PPTX, and MP4 files are stored in MySQL (maximum 100 MB each);
cover images are limited to 15 MB. Analytics summaries cover
the last 30 days and refresh every 30 seconds; they contain pseudonymous browser
IDs, not names or email addresses.

The admin navigation includes **Permainan**, where public game cards can be
edited, reordered, activated, or hidden; card artwork can be uploaded. Each
entry must point to a game route that already exists in the application, since
the game implementation itself is code-managed. **Sertifikat** lets admins
search and download issued certificates and replace or restore the PNG
certificate template (landscape PNG, 900×600–4000×3000, aspect ratio 1.2–1.7,
maximum 10 MB). The selected template is stored in MySQL and is used for
subsequent PDF downloads, including re-downloads of certificates already
issued. Issued certificate records remain read-only for auditability.

## Pages

- `/` — homepage and CCUS overview
- `/tentang-kami` — about page
- `/uji-pemahaman` — interactive CCUS quiz
- `/permainan` — interactive game catalog
- `/permainan/misi-karbon-ccs` — CCS Commander
- `/permainan/ccs-driller` — CCS Driller
- `/materi-modul` — searchable, filterable resource catalog and placeholder downloads
- `/belajar-ccus` — six-step learning catalog
- `/belajar-ccus/[slug]` — interactive lessons with sequential unlocks
- `/admin/forgot-password` — recovery-key-protected Admin password reset

Lesson unlock progress remains in the learner's browser, while progress events,
page engagement, quiz results, and resource downloads are sent to the shared
database for aggregate admin reporting. Resource downloads use the placeholder
text files from the Laravel project until an administrator uploads shared files.
Content or files previously saved only in a browser are not automatically
migrated; add them again through the admin editor after configuring MySQL.
Completed Evaluasi attempts issue a downloadable certificate; Latihan does not.

## Checks

```bash
npm run lint
npm run build
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
