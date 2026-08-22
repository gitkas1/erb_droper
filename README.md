# File Drop Mailer

A one-page website: anyone with the link can drop a file (audio, video, PDF, anything),
and it lands in your inbox as an email attachment automatically.

## How it works
- `public/index.html` — the page people see and upload from
- `server.js` — receives the file and emails it to you, then deletes its own copy
- Files are **not** stored permanently anywhere — they only exist for the few seconds
  it takes to attach them to the email

## 1. Install dependencies

Open this folder in VS Code, open a terminal, and run:

```bash
npm install
```

## 2. Get a Gmail "App Password"

Gmail won't let apps log in with your normal password. You need a special one:

1. Turn on 2-Step Verification on your Google account (if it isn't already): https://myaccount.google.com/security
2. Go to https://myaccount.google.com/apppasswords
3. Create a new app password (name it anything, e.g. "file-drop-mailer")
4. Google gives you a 16-character password — copy it

(Using a different email provider like Outlook? It works the same way — just change
`service: 'gmail'` in `server.js` to your provider, e.g. `'hotmail'`, or use SMTP host/port
settings instead.)

## 3. Configure your `.env` file

Copy the example file:

```bash
cp .env.example .env
```

Open `.env` and fill in:
- `SMTP_EMAIL` — the Gmail address that will send the notification
- `SMTP_APP_PASSWORD` — the 16-character app password from step 2
- `RECEIVING_EMAIL` — the address you want uploads sent **to** (can be the same address)

## 4. Run it locally

```bash
npm start
```

Visit `http://localhost:3000` in your browser, upload a test file, and check your inbox.

## 5. Put it on the real internet

Right now it only works on your own computer. To get a public link anyone can open:

1. Push this folder to a GitHub repo (make sure `.env` is in `.gitignore` — never commit it)
2. Create a free account on a host like **Render** (render.com) or **Railway** (railway.app)
3. Create a new "Web Service" pointing at your GitHub repo
4. In the host's dashboard, add the same three environment variables from your `.env`
   (`SMTP_EMAIL`, `SMTP_APP_PASSWORD`, `RECEIVING_EMAIL`) under their "Environment Variables" settings
5. Deploy — you'll get a public URL like `https://your-app.onrender.com` that anyone can open

## Good to know

- **20MB file size limit.** This is intentional — Gmail and most inboxes reject emails
  with attachments bigger than ~25MB, so the server rejects anything over 20MB with a
  clear error message rather than silently failing.
- **Anyone with the link can upload.** There's no login. If you want to restrict who can
  use it later, you could add a simple password field or an access code.
- **Large files (long videos etc.) won't fit as attachments.** If you outgrow the 20MB
  limit, the fix is to store the file somewhere (like AWS S3 or Cloudinary) and email
  yourself a download link instead of the file itself — a good next upgrade once this
  version is working.
