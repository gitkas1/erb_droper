require('dotenv').config();
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// 20MB keeps us safely under Gmail/Outlook's ~25MB attachment cap
const MAX_FILE_BYTES = 20 * 1024 * 1024;

// Temp folder to hold a file just long enough to attach it to the email
const UPLOAD_DIR = path.join(__dirname, 'tmp-uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: MAX_FILE_BYTES }
});

// Fail fast at startup if the required email settings are missing
['SMTP_EMAIL', 'SMTP_APP_PASSWORD', 'RECEIVING_EMAIL'].forEach((key) => {
  if (!process.env[key]) {
    console.warn(`Warning: ${key} is not set in .env — emails will fail until it is.`);
  }
});

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD
  }
});

app.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file was attached to the request.' });
  }

  const filePath = req.file.path;
  const originalName = req.file.originalname;
  const sizeMB = (req.file.size / (1024 * 1024)).toFixed(2);

  try {
    await transporter.sendMail({
      from: process.env.SMTP_EMAIL,
      to: process.env.RECEIVING_EMAIL,
      subject: `New file received: ${originalName}`,
      text: `Someone uploaded "${originalName}" (${sizeMB} MB) through your site. It's attached to this email.`,
      attachments: [{ filename: originalName, path: filePath }]
    });

    res.json({ message: `"${originalName}" was sent to your email.` });
  } catch (err) {
    console.error('Email send failed:', err.message);
    res.status(500).json({ error: 'Upload succeeded but the email failed to send. Check your SMTP settings.' });
  } finally {
    // Always clean up the temp file, whether the email succeeded or not
    fs.unlink(filePath, () => {});
  }
});

// Handles Multer errors (e.g. file too large) with a friendly message
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: `File is too large. Max size is ${MAX_FILE_BYTES / (1024 * 1024)}MB.` });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
