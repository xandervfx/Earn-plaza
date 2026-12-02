
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key';

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Frem5462@zod',
  database: process.env.DB_NAME || 'earn_plaza',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your_email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your_email_app_password'
  }
});

// --- MIDDLEWARES ---

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No valid token provided.' });
  }

  try {
    req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

const optionalToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    } catch (err) {
      // Ignore token errors for public queries.
    }
  }
  next();
};

const verifyAdmin = async (req, res, next) => {
  try {
    const [users] = await db.query(
      'SELECT role FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length || users[0].role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    next();
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify admin status.' });
  }
};

// --- AUTH ROUTES ---

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, referralCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const myReferralCode =
      name.toLowerCase().replace(/\s+/g, '') +
      Math.floor(1000 + Math.random() * 9000);

    let referredBy = null;

    if (referralCode) {
      const [referrer] = await db.query(
        'SELECT referral_code FROM users WHERE referral_code = ?',
        [referralCode]
      );

      if (referrer.length) referredBy = referrer[0].referral_code;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users
       (name, email, password, referral_code, referred_by)
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), email, hashedPassword, myReferralCode, referredBy]
    );

    const userId = result.insertId;
    const token = jwt.sign(
      { id: userId, email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: {
        id: userId,
        name: name.trim(),
        email,
        role: 'user',
        referral_code: myReferralCode
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (!users.length) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance,
        referrals_count: user.referrals_count,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email, balance, referrals_count, role FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ success: true, user: users[0] });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

// --- USER PROFILE MANAGEMENT ROUTES ---

app.get('/api/user/profile', verifyToken, async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, name, email, balance, referrals_count,
              role, referral_code, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ success: true, user: users[0] });
  } catch (err) {
    console.error('Fetch profile error:', err);
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

app.put('/api/user/profile', verifyToken, async (req, res) => {
  try {
    const name = typeof req.body.name === 'string'
      ? req.body.name.trim()
      : '';

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({
        error: 'Name must be between 2 and 100 characters.'
      });
    }

    const [result] = await db.query(
      'UPDATE users SET name = ? WHERE id = ?',
      [name, req.user.id]
    );

    if (result.affectedRows === 0) {
      const [users] = await db.query(
        'SELECT id FROM users WHERE id = ?',
        [req.user.id]
      );

      if (!users.length) {
        return res.status(404).json({ error: 'User not found.' });
      }
    }

    const [updatedUsers] = await db.query(
      `SELECT id, name, email, balance, referrals_count,
              role, referral_code, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUsers[0]
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.post('/api/user/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        error: 'Current password and new password are required.'
      });
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({
        error: 'New password must be between 8 and 128 characters.'
      });
    }

    const [users] = await db.query(
      'SELECT id, password FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const matches = await bcrypt.compare(
      currentPassword,
      users[0].password
    );

    if (!matches) {
      return res.status(400).json({
        error: 'Current password is incorrect.'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, req.user.id]
    );

    res.json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to change password.' });
  }
});

// --- FORGOT AND RESET PASSWORD ---

// Request a password-reset code (manual email delivery for now)
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        error: 'Please enter your email address.'
      });
    }

    // Check whether the account exists.
    const [users] = await db.query(
      'SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1',
      [email]
    );

    if (!users.length) {
      return res.status(404).json({
        error: 'No account was found with that email address.'
      });
    }

    // Generate a six-digit code.
    const otp = String(
      Math.floor(100000 + Math.random() * 900000)
    );

    // Code expires in 15 minutes.
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Save the code in the existing database columns.
    await db.query(
      `UPDATE users
       SET reset_otp = ?, reset_otp_expires = ?
       WHERE id = ?`,
      [otp, expiresAt, users[0].id]
    );

    // No automated email is sent here.
    // Retrieve the saved code and send it manually.
    console.log('Password reset requested for:', email);

    return res.json({
      success: true,
      message:
        'Your reset request has been accepted. Contact Earn Plaza support to receive your verification code.'
    });
  } catch (err) {
    console.error('Forgot password error:', err);

    return res.status(500).json({
      error: 'Unable to create a reset code right now. Please try again.'
    });
  }
});

// Verify the code and update the password.
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const otp = String(req.body?.otp || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        error: 'All fields are required.'
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        error: 'Enter a valid six-digit verification code.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters.'
      });
    }

    const [users] = await db.query(
      `SELECT id, reset_otp, reset_otp_expires
       FROM users
       WHERE LOWER(email) = ?
       LIMIT 1`,
      [email]
    );

    if (!users.length) {
      return res.status(400).json({
        error: 'Invalid or expired verification code.'
      });
    }

    const user = users[0];

    // Check the code and its expiration.
    if (
      !user.reset_otp ||
      String(user.reset_otp) !== otp ||
      !user.reset_otp_expires ||
      new Date() > new Date(user.reset_otp_expires)
    ) {
      return res.status(400).json({
        error: 'Invalid or expired verification code.'
      });
    }

    // Hash the new password using your existing bcrypt setup.
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password and clear the code so it cannot be reused.
    await db.query(
      `UPDATE users
       SET password = ?,
           reset_otp = NULL,
           reset_otp_expires = NULL
       WHERE id = ?`,
      [hashedPassword, user.id]
    );

    return res.json({
      success: true,
      message: 'Password reset successfully! You can now log in.'
    });
  } catch (err) {
    console.error('Reset password error:', err);

    return res.status(500).json({
      error: 'Server error resetting password.'
    });
  }
});
// --- TASK ROUTES ---


 // --- TASK ROUTES ---

// GET ALL AVAILABLE TASKS
app.get('/api/tasks', optionalToken, async (req, res) => {
  try {
    let query = `
      SELECT * FROM tasks
      WHERE (expires_at IS NULL OR expires_at > NOW())
      AND slots_claimed < slots
    `;

    const params = [];

    if (req.user && req.user.id) {
      query += `
        AND id NOT IN (
          SELECT task_id
          FROM task_submissions
          WHERE user_id = ?
        )
      `;
      params.push(req.user.id);
    }

    query += ' ORDER BY created_at DESC';

    const [tasks] = await db.query(query, params);
    res.json(tasks);
  } catch (err) {
    console.error('Fetch tasks error:', err);
    res.status(500).json({
      error: 'Failed to fetch tasks.'
    });
  }
});


// CREATE A TASK
app.post('/api/tasks', verifyToken, async (req, res) => {
  try {
    const {
      title,
      description,
      reward,
      category,
      slots,
      durationHours,
      link
    } = req.body;

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof description !== 'string' ||
      !description.trim() ||
      reward === undefined ||
      reward === null ||
      reward === ''
    ) {
      return res.status(400).json({
        error: 'Title, description, and reward are required.'
      });
    }

    const taskReward = Number(reward);

    if (!Number.isFinite(taskReward) || taskReward <= 0) {
      return res.status(400).json({
        error: 'Reward must be a valid amount greater than zero.'
      });
    }

    // Validate the optional task link.
    let taskLink = null;

    if (typeof link === 'string' && link.trim()) {
      try {
        const parsedLink = new URL(link.trim());

        if (!['http:', 'https:'].includes(parsedLink.protocol)) {
          return res.status(400).json({
            error: 'Task link must use http:// or https://.'
          });
        }

        taskLink = parsedLink.href;
      } catch {
        return res.status(400).json({
          error: 'Please enter a valid task URL, including https://.'
        });
      }
    }

    const parsedHours = parseInt(durationHours, 10);
    const hours =
      Number.isFinite(parsedHours) && parsedHours > 0
        ? parsedHours
        : 24;

    const parsedSlots = parseInt(slots, 10);
    const taskSlots =
      Number.isFinite(parsedSlots) && parsedSlots > 0
        ? parsedSlots
        : 10;

    const expiresAt = new Date(
      Date.now() + hours * 60 * 60 * 1000
    );

    const [result] = await db.query(
      `INSERT INTO tasks
       (title, description, link, reward, category, slots,
        expires_at, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description.trim(),
        taskLink,
        taskReward,
        category || 'social',
        taskSlots,
        expiresAt,
        req.user.id
      ]
    );

    const [newTask] = await db.query(
      'SELECT * FROM tasks WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json(newTask[0]);
  } catch (err) {
    console.error('Create task error:', err);
    return res.status(500).json({
      error: 'Failed to create task.'
    });
  }
});


// SUBMIT TASK PROOF
app.post('/api/tasks/submit', verifyToken, async (req, res) => {
  try {
    const { taskId, proof } = req.body;

    if (!taskId || !proof) {
      return res.status(400).json({
        error: 'Task ID and proof are required.'
      });
    }

    const [tasks] = await db.query(
      `SELECT * FROM tasks
       WHERE id = ?
       AND (expires_at IS NULL OR expires_at > NOW())
       AND slots_claimed < slots`,
      [taskId]
    );

    if (!tasks.length) {
      return res.status(400).json({
        error: 'Task is expired, full, or does not exist.'
      });
    }

    const [existing] = await db.query(
      `SELECT id FROM task_submissions
       WHERE task_id = ? AND user_id = ?`,
      [taskId, req.user.id]
    );

    if (existing.length) {
      return res.status(400).json({
        error: 'You have already submitted proof for this task.'
      });
    }

    await db.query(
      `INSERT INTO task_submissions
       (task_id, user_id, proof, status)
       VALUES (?, ?, ?, 'pending')`,
      [taskId, req.user.id, proof]
    );

    await db.query(
      `UPDATE tasks
       SET slots_claimed = slots_claimed + 1
       WHERE id = ?`,
      [tasks[0].id]
    );

    return res.json({
      success: true,
      message: 'Proof submitted successfully! Waiting for admin approval.'
    });
  } catch (err) {
    console.error('Task submission error:', err);
    return res.status(500).json({
      error: 'Server error processing task submission.'
    });
  }
});


 // --- SUPPORT REQUEST ROUTE ---

app.post('/api/support', optionalToken, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const topic = String(req.body?.topic || 'other').trim();
    const reference = String(req.body?.reference || '').trim();
    const message = String(req.body?.message || '').trim();

    const allowedTopics = [
      'deposit',
      'withdrawal',
      'task',
      'account',
      'referral',
      'other'
    ];

    if (!name || !email || !message) {
      return res.status(400).json({
        error: 'Name, email, and message are required.'
      });
    }

    if (name.length > 100 || email.length > 254 ||
        reference.length > 150 || message.length > 3000) {
      return res.status(400).json({
        error: 'One or more fields exceed the allowed length.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        error: 'Please provide a valid email address.'
      });
    }

    if (message.length < 10) {
      return res.status(400).json({
        error: 'Please provide more details about your issue.'
      });
    }

    if (!allowedTopics.includes(topic)) {
      return res.status(400).json({
        error: 'Please select a valid support topic.'
      });
    }

    // Email credentials must be configured in Railway.
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('Support email credentials are not configured.');

      return res.status(503).json({
        error: 'Support email is temporarily unavailable. Please email earnplazza@gmail.com directly.'
      });
    }

    const topicLabels = {
      deposit: 'Deposit problem',
      withdrawal: 'Withdrawal problem',
      task: 'Task or reward',
      account: 'Login or account',
      referral: 'Referral problem',
      other: 'Other enquiry'
    };

    await transporter.sendMail({
      from: `"Earn Plaza Support" <${process.env.EMAIL_USER}>`,
      to: 'earnplazza@gmail.com',
      replyTo: email,
      subject: `[Earn Plaza Support] ${topicLabels[topic]}`,
      text: [
        'New support request received.',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topicLabels[topic]}`,
        `Reference: ${reference || 'Not provided'}`,
        '',
        'Message:',
        message
      ].join('\n')
    });

    console.log('Support request email sent for topic:', topic);

    return res.status(200).json({
      success: true,
      message: 'Your support request was sent successfully. Our team will review it.'
    });
  } catch (err) {
    console.error('Support request email error:', err);

    return res.status(500).json({
      error: 'We could not send your support request right now. Please try emailing earnplazza@gmail.com directly.'
    });
  }
});



// --- DEPOSIT ROUTES ---

const CRYPTO_WALLET_ADDRESS = '0x826D0987B2536fB7e4DAf457c8e8b2d8fdAcb5Aa';
const CRYPTO_NETWORK = 'BNB Smart Chain (BEP20)';
const CRYPTO_PAYMENT_METHOD = 'Crypto (USDT BEP20)';
const CRYPTO_PAYMENT_WINDOW_MINUTES = 15;


// 1. CREATE CRYPTO PAYMENT REQUEST

app.post('/api/user/deposit/pay-now', verifyToken, async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Enter a valid deposit amount.' });
    }

    const paymentReference =
      `EP-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

    // Expire old crypto requests that have not received a transaction hash.
    await db.query(
      `UPDATE deposits
       SET status = 'expired'
       WHERE user_id = ?
       AND payment_method IN (?, 'Crypto (USDT)')
       AND status = 'pending'
       AND transaction_hash IS NULL
       AND expires_at IS NOT NULL
       AND expires_at <= NOW()`,
      [req.user.id, CRYPTO_PAYMENT_METHOD]
    );

    const [result] = await db.query(
      `INSERT INTO deposits
       (user_id, amount, payment_method, reference,
        payment_reference, expires_at, status)
       VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE), 'pending')`,
      [
        req.user.id,
        amount,
        CRYPTO_PAYMENT_METHOD,
        paymentReference,
        paymentReference
      ]
    );

    const [requests] = await db.query(
      `SELECT expires_at FROM deposits WHERE id = ?`,
      [result.insertId]
    );

    return res.json({
      success: true,
      message: 'Crypto payment request created.',
      depositId: result.insertId,
      paymentReference,
      amount,
      walletAddress: CRYPTO_WALLET_ADDRESS,
      network: CRYPTO_NETWORK,
      currency: 'USDT',
      expiresAt: requests[0].expires_at,
      durationMinutes: CRYPTO_PAYMENT_WINDOW_MINUTES
    });

  } catch (err) {
    console.error('Crypto payment request error:', err);
    return res.status(500).json({
      error: 'Could not create crypto payment request.'
    });
  }
});


// 2. SUBMIT DEPOSIT REQUEST

app.post(
  ['/api/user/deposit', '/api/user/deposits', '/api/deposits'],
  verifyToken,
  async (req, res) => {
    const {
      amount,
      reference,
      referenceId,
      paymentMethod,
      paymentReference,
      transactionHash,
      proofUrl
    } = req.body;

    const depositAmount = Number(amount);

    if (!Number.isFinite(depositAmount) || depositAmount <= 0) {
      return res.status(400).json({ error: 'Invalid deposit amount.' });
    }

    const isCrypto = [
      'Crypto (USDT)',
      'Crypto (USDT BEP20)'
    ].includes(paymentMethod);

    try {
      if (isCrypto) {
        const txHash = String(
          transactionHash || reference || referenceId || ''
        ).trim();

        if (!paymentReference || !txHash) {
          return res.status(400).json({
            error: 'Payment reference and transaction hash are required.'
          });
        }

        const [result] = await db.query(
          `UPDATE deposits
           SET transaction_hash = ?,
               reference = ?,
               proof_url = ?
           WHERE user_id = ?
           AND payment_reference = ?
           AND amount = ?
           AND status = 'pending'
           AND transaction_hash IS NULL
           AND expires_at > NOW()`,
          [
            txHash,
            txHash,
            proofUrl || null,
            req.user.id,
            paymentReference,
            depositAmount
          ]
        );

        if (result.affectedRows !== 1) {
          return res.status(400).json({
            error: 'This payment request is expired, invalid, or already submitted. Please create a new Pay Now request.'
          });
        }

        return res.json({
          success: true,
          message: 'Crypto payment submitted successfully! Awaiting manual verification.',
          paymentReference
        });
      }

      // Existing bank transfer and other payment methods.
      const txRef = reference || referenceId ||
        `DEP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const [result] = await db.query(
        `INSERT INTO deposits
         (user_id, amount, payment_method, reference, proof_url, status)
         VALUES (?, ?, ?, ?, ?, 'pending')`,
        [
          req.user.id,
          depositAmount,
          paymentMethod || 'Bank Transfer',
          txRef,
          proofUrl || null
        ]
      );

      return res.json({
        success: true,
        message: 'Deposit request submitted successfully! Awaiting approval.',
        depositId: result.insertId,
        reference: txRef
      });

    } catch (err) {
      console.error('Deposit request error:', err);
      return res.status(500).json({
        error: 'Failed to process deposit request.'
      });
    }
  }
);


// 3. ADMIN FETCH DEPOSITS

app.get('/api/admin/deposits', verifyToken, verifyAdmin, async (req, res) => {
  try {
    // Expire crypto requests where no transaction hash was submitted.
    await db.query(
      `UPDATE deposits
       SET status = 'expired'
       WHERE payment_method IN (?, 'Crypto (USDT)')
       AND status = 'pending'
       AND transaction_hash IS NULL
       AND expires_at IS NOT NULL
       AND expires_at <= NOW()`,
      [CRYPTO_PAYMENT_METHOD]
    );

    const [deposits] = await db.query(`
      SELECT d.*, u.name AS user_name, u.email AS user_email
      FROM deposits d
      LEFT JOIN users u ON d.user_id = u.id
      ORDER BY d.created_at DESC
    `);

    res.json(deposits);

  } catch (err) {
    console.error('Fetch admin deposits error:', err);
    res.status(500).json({
      error: 'Failed to fetch deposit requests.'
    });
  }
});


// 4. ADMIN APPROVE OR REJECT DEPOSITS

app.post('/api/admin/deposits/:id/action', verifyToken, verifyAdmin, async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [deposits] = await connection.query(
      `SELECT *,
              (expires_at IS NOT NULL AND expires_at <= NOW()) AS payment_expired
       FROM deposits
       WHERE id = ? AND status = 'pending'
       FOR UPDATE`,
      [req.params.id]
    );

    if (!deposits.length) {
      await connection.rollback();
      return res.status(404).json({
        error: 'Pending deposit request not found.'
      });
    }

    const deposit = deposits[0];
    const { action } = req.body;

    const isCrypto = [
      'Crypto (USDT)',
      CRYPTO_PAYMENT_METHOD
    ].includes(deposit.payment_method);

    const refCode =
      deposit.transaction_hash ||
      deposit.reference ||
      deposit.reference_id ||
      'N/A';

    if (action === 'approve') {

      // Crypto deposits must have a submitted transaction hash.
      // A hash submitted before expiry can still be manually approved later.
      if (isCrypto && !deposit.transaction_hash) {
        if (deposit.payment_expired) {
          await connection.query(
            `UPDATE deposits SET status = 'expired' WHERE id = ?`,
            [req.params.id]
          );

          await connection.commit();

          return res.status(400).json({
            error: 'This crypto payment request has expired without a submitted transaction hash.'
          });
        }

        await connection.rollback();

        return res.status(400).json({
          error: 'Cannot approve this crypto deposit without a transaction hash.'
        });
      }

      await connection.query(
        `UPDATE deposits SET status = 'approved' WHERE id = ?`,
        [req.params.id]
      );

      await connection.query(
        `UPDATE users SET balance = balance + ? WHERE id = ?`,
        [deposit.amount, deposit.user_id]
      );

      await connection.query(
        `INSERT INTO transactions
         (user_id, type, amount, description, status)
         VALUES (?, 'deposit', ?, ?, 'completed')`,
        [
          deposit.user_id,
          deposit.amount,
          `Wallet Deposit (Ref: ${refCode})`
        ]
      );

      await connection.commit();

      return res.json({
        success: true,
        message: 'Deposit approved and balance credited!'
      });
    }

    if (action === 'reject') {
      await connection.query(
        `UPDATE deposits SET status = 'rejected' WHERE id = ?`,
        [req.params.id]
      );

      await connection.commit();

      return res.json({
        success: true,
        message: 'Deposit request rejected.'
      });
    }

    await connection.rollback();

    return res.status(400).json({
      error: 'Invalid action specified.'
    });

  } catch (err) {
    await connection.rollback();

    console.error('Deposit action error:', err);

    return res.status(500).json({
      error: 'Failed to process deposit action.'
    });

  } finally {
    connection.release();
  }
});


// --- TASK SUBMISSION ADMIN ROUTES ---

app.get('/api/admin/submissions', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [submissions] = await db.query(`
      SELECT s.*, t.title AS task_title, t.reward,
             u.name AS user_name, u.email AS user_email
      FROM task_submissions s
      JOIN tasks t ON s.task_id = t.id
      JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
    `);

    res.json(submissions);
  } catch (err) {
    console.error('Fetch admin submissions error:', err);
    res.status(500).json({ error: 'Failed to fetch task submissions.' });
  }
});

app.post('/api/admin/submissions/:id/action', verifyToken, verifyAdmin, async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [subs] = await connection.query(
      `SELECT s.*, t.title, t.reward
       FROM task_submissions s
       JOIN tasks t ON s.task_id = t.id
       WHERE s.id = ? FOR UPDATE`,
      [req.params.id]
    );

    if (!subs.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'Submission not found.' });
    }

    const sub = subs[0];

    if (sub.status !== 'pending') {
      await connection.rollback();
      return res.status(400).json({ error: `Submission is already ${sub.status}.` });
    }

    if (req.body.action === 'approve') {
      await connection.query(
        'UPDATE task_submissions SET status = "approved" WHERE id = ?',
        [req.params.id]
      );

      await connection.query(
        'UPDATE users SET balance = balance + ? WHERE id = ?',
        [sub.reward, sub.user_id]
      );

      await connection.query(
        `INSERT INTO transactions
         (user_id, type, amount, description, status)
         VALUES (?, "earning", ?, ?, "completed")`,
        [sub.user_id, sub.reward, `Earned from task: ${sub.title}`]
      );

      await connection.commit();
      return res.json({ success: true, message: 'Submission approved and user credited!' });
    }

    if (req.body.action === 'reject') {
      await connection.query(
        'UPDATE task_submissions SET status = "rejected" WHERE id = ?',
        [req.params.id]
      );

      await connection.query(
        'UPDATE tasks SET slots_claimed = GREATEST(0, slots_claimed - 1) WHERE id = ?',
        [sub.task_id]
      );

      await connection.commit();
      return res.json({ success: true, message: 'Submission rejected.' });
    }

    await connection.rollback();
    res.status(400).json({ error: 'Invalid action.' });
  } catch (err) {
    await connection.rollback();
    console.error('Admin submission action error:', err);
    res.status(500).json({ error: 'Server error processing submission action.' });
  } finally {
    connection.release();
  }
});

// --- REFERRAL ROUTES ---

app.get('/api/user/referrals', verifyToken, async (req, res) => {
  try {
    const [userRows] = await db.query(
      'SELECT referral_code FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!userRows.length) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const myCode = userRows[0].referral_code;

    const [refRows] = await db.query(
      'SELECT COUNT(*) AS total_referrals FROM users WHERE referred_by = ?',
      [myCode]
    );

    res.json({
      referralCode: myCode,
      referralLink: `http://localhost:5173/?ref=${myCode}`,
      totalReferrals: refRows[0].total_referrals
    });
  } catch (err) {
    console.error('Error fetching referral stats:', err);
    res.status(500).json({ error: 'Failed to fetch referral data.' });
  }
});

app.get('/api/user/referrals/:userId', verifyToken, async (req, res) => {
  try {
    const [userRows] = await db.query(
      'SELECT referral_code FROM users WHERE id = ?',
      [req.params.userId]
    );

    if (!userRows.length) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const [referrals] = await db.query(
      'SELECT id, name, email, created_at FROM users WHERE referred_by = ?',
      [userRows[0].referral_code]
    );

    res.json(referrals);
  } catch (err) {
    console.error('Fetch referrals error:', err);
    res.status(500).json({ error: 'Failed to fetch referral list.' });
  }
});

// --- WITHDRAWALS AND TRANSACTIONS ---

const MIN_REFERRALS_REQUIRED = 3;
const MIN_WITHDRAWAL_AMOUNT = 10.0;

app.post('/api/withdrawals', verifyToken, async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { amount, paymentMethod, accountDetails } = req.body;
    const withdrawAmount = parseFloat(amount);

    if (isNaN(withdrawAmount) || withdrawAmount < MIN_WITHDRAWAL_AMOUNT) {
      await connection.rollback().catch(() => {});
      return res.status(400).json({
        error: `Minimum withdrawal amount is $${MIN_WITHDRAWAL_AMOUNT.toFixed(2)}.`
      });
    }

    if (!accountDetails || typeof accountDetails !== 'string' || !accountDetails.trim()) {
      return res.status(400).json({ error: 'Please provide valid account or destination details.' });
    }

    await connection.beginTransaction();

    const [users] = await connection.query(
      'SELECT balance, referral_code FROM users WHERE id = ? FOR UPDATE',
      [req.user.id]
    );

    if (!users.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = users[0];
    const currentBalance = parseFloat(user.balance);

    const [refRows] = await connection.query(
      'SELECT COUNT(*) AS total FROM users WHERE referred_by = ?',
      [user.referral_code]
    );

    const activeReferrals = Number(refRows[0].total);


console.log('[Withdrawal eligibility check]', {
  database: process.env.DB_NAME,
  userId: req.user.id,
  referralCode: user.referral_code,
  activeReferrals,
  required: MIN_REFERRALS_REQUIRED
});

const [matchingReferrals] = await connection.query(
  `SELECT id, referral_code, referred_by
   FROM users
   WHERE referred_by = ?`,
  [user.referral_code]
);

console.log('[Matching referral records]', matchingReferrals);

    if (activeReferrals < MIN_REFERRALS_REQUIRED) {
      await connection.rollback();
      return res.status(400).json({
        error: `Withdrawal locked. You need at least ${MIN_REFERRALS_REQUIRED} referrals to withdraw (You currently have ${activeReferrals}).`
      });
    }

    if (currentBalance < withdrawAmount) {
      await connection.rollback();
      return res.status(400).json({
        error: `Insufficient balance. Your balance is $${currentBalance.toFixed(2)}.`
      });
    }

    const fee = withdrawAmount * 0.25;
    const netPayout = withdrawAmount - fee;

    await connection.query(
      'UPDATE users SET balance = balance - ? WHERE id = ?',
      [withdrawAmount, req.user.id]
    );

    const description =
      `Method: ${paymentMethod} | Details: ${accountDetails.trim()} | Fee: $${fee.toFixed(2)}`;

    await connection.query(
      `INSERT INTO transactions
       (user_id, type, amount, fee, description, status)
       VALUES (?, 'withdrawal', ?, ?, ?, 'pending')`,
      [req.user.id, netPayout, fee, description]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Withdrawal request submitted successfully!',
      requested: withdrawAmount,
      fee,
      netPayout,
      newBalance: (currentBalance - withdrawAmount).toFixed(2)
    });
  } catch (err) {
    await connection.rollback();
    console.error('Withdrawal error:', err);
    res.status(500).json({ error: 'Server error processing withdrawal.' });
  } finally {
    connection.release();
  }
});

app.get('/api/user/earnings-history/:userId', verifyToken, async (req, res) => {
  try {
    const requestedUserId = req.params.userId;

    if (parseInt(req.user.id, 10) !== parseInt(requestedUserId, 10)) {
      const [adminCheck] = await db.query(
        'SELECT role FROM users WHERE id = ?',
        [req.user.id]
      );

      if (!adminCheck.length || adminCheck[0].role !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden. Cannot access another user\'s ledger.'
        });
      }
    }

    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC',
      [requestedUserId]
    );

    res.json(transactions);
  } catch (err) {
    console.error('History fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch transaction history.' });
  }
});

app.get('/api/admin/withdrawals', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [withdrawals] = await db.query(`
      SELECT t.*, u.name AS user_name, u.email AS user_email,
        (SELECT COUNT(*) FROM users ref
         WHERE ref.referred_by = u.referral_code) AS referrals_count
      FROM transactions t
      JOIN users u ON t.user_id = u.id
      WHERE t.type = 'withdrawal'
      ORDER BY t.created_at DESC
    `);

    res.json(withdrawals);
  } catch (err) {
    console.error('Fetch admin withdrawals error:', err);
    res.status(500).json({ error: 'Failed to fetch withdrawal requests.' });
  }
});

app.post('/api/admin/withdrawals/:id/action', verifyToken, verifyAdmin, async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [txs] = await connection.query(
      'SELECT * FROM transactions WHERE id = ? AND type = "withdrawal" FOR UPDATE',
      [req.params.id]
    );

    if (!txs.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'Withdrawal transaction not found.' });
    }

    const tx = txs[0];

    if (tx.status !== 'pending') {
      await connection.rollback();
      return res.status(400).json({ error: `Withdrawal is already ${tx.status}.` });
    }

    if (req.body.action === 'approve') {
      await connection.query(
        'UPDATE transactions SET status = "completed" WHERE id = ?',
        [req.params.id]
      );

      await connection.commit();
      return res.json({ success: true, message: 'Withdrawal marked as approved/completed.' });
    }

    if (req.body.action === 'reject') {
      const totalRefund = Number(tx.amount) + Number(tx.fee || 0);

      await connection.query(
        'UPDATE users SET balance = balance + ? WHERE id = ?',
        [totalRefund, tx.user_id]
      );

      await connection.query(
        `UPDATE transactions
         SET status = "rejected",
             description = CONCAT(description, " [REJECTED & REFUNDED]")
         WHERE id = ?`,
        [req.params.id]
      );

      await connection.commit();
      return res.json({
        success: true,
        message: 'Withdrawal rejected and funds refunded to user balance.'
      });
    }

    await connection.rollback();
    res.status(400).json({ error: 'Invalid action.' });
  } catch (err) {
    await connection.rollback();
    console.error('Admin withdrawal action error:', err);
    res.status(500).json({ error: 'Server error processing withdrawal action.' });
  } finally {
    connection.release();
  }
});




// --- EPT MINING SYSTEM ---

const MINING_INTERVAL_SECONDS = 20;
const MINING_DURATION_HOURS = 5;
const MINING_COOLDOWN_HOURS = 3;
const MAX_SESSION_EPT = 900;

const EPT_CONVERSION_RATE = 0.0001;
const MIN_EPT_CONVERSION = 100;

// Credit rewards using database time and locked database records.

async function settleMiningSession(connection, userId) {
  const [[clock]] = await connection.query(
    'SELECT UNIX_TIMESTAMP(NOW()) AS now_ts'
  );

  const now = Number(clock.now_ts);

  const [rows] = await connection.query(
    `SELECT id, status,
            UNIX_TIMESTAMP(started_at) AS started_ts,
            UNIX_TIMESTAMP(ends_at) AS ends_ts,
            UNIX_TIMESTAMP(cooldown_ends_at) AS cooldown_ts,
            UNIX_TIMESTAMP(last_rewarded_at) AS last_rewarded_ts
     FROM mining_sessions
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 1 FOR UPDATE`,
    [userId]
  );

  const session = rows[0] || null;

  if (session && session.status === 'active') {
    const earningUntil = Math.min(now, Number(session.ends_ts));
    const rewardFrom = Math.max(
      Number(session.started_ts),
      Number(session.last_rewarded_ts)
    );

    const elapsed = Math.max(0, earningUntil - rewardFrom);

    const [creditedRows] = await connection.query(
      `SELECT COALESCE(SUM(amount), 0) AS credited
       FROM ept_transactions
       WHERE user_id = ?
       AND description = ?`,
      [userId, `Mining session #${session.id}`]
    );

    const alreadyCredited = Number(creditedRows[0].credited);

    const remainingReward = Math.max(
      0,
      MAX_SESSION_EPT - alreadyCredited
    );

    const earned = Math.min(
      remainingReward,
      Math.floor(elapsed / MINING_INTERVAL_SECONDS)
    );

    if (earned > 0) {
      await connection.query(
        'UPDATE users SET ept_balance = ept_balance + ? WHERE id = ?',
        [earned, userId]
      );

      await connection.query(
        `INSERT INTO ept_transactions
         (user_id, amount, type, description)
         VALUES (?, ?, 'mining', ?)`,
        [userId, earned, `Mining session #${session.id}`]
      );

      await connection.query(
        `UPDATE mining_sessions
         SET last_rewarded_at = DATE_ADD(
           last_rewarded_at, INTERVAL ? SECOND
         )
         WHERE id = ?`,
        [earned * MINING_INTERVAL_SECONDS, session.id]
      );
    }

    if (now >= Number(session.ends_ts)) {
      await connection.query(
        `UPDATE mining_sessions
         SET status = 'completed'
         WHERE id = ?`,
        [session.id]
      );

      session.status = 'completed';
    }
  }

  return { session, now };
}

// GET MINING STATUS AND CREDIT EARNED REWARDS

app.get('/api/mining/status', verifyToken, async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [users] = await connection.query(
      'SELECT id, ept_balance FROM users WHERE id = ? FOR UPDATE',
      [req.user.id]
    );

    if (!users.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'User not found.' });
    }

    const { session, now } = await settleMiningSession(
      connection,
      req.user.id
    );

    const [balances] = await connection.query(
      'SELECT ept_balance FROM users WHERE id = ?',
      [req.user.id]
    );

    const [statsRows] = await connection.query(
      `SELECT COUNT(*) AS sessions,
              COALESCE(
                SUM(TIMESTAMPDIFF(
                  SECOND, started_at, LEAST(NOW(), ends_at)
                )), 0
              ) AS total_time_seconds
       FROM mining_sessions
       WHERE user_id = ?`,
      [req.user.id]
    );

    let status = 'ready';
    let remainingSeconds = 0;
    let sessionPoints = 0;

    if (session) {
      const [rewardRows] = await connection.query(
        `SELECT COALESCE(SUM(amount), 0) AS points
         FROM ept_transactions
         WHERE user_id = ?
         AND description = ?`,
        [req.user.id, `Mining session #${session.id}`]
      );

      sessionPoints = Number(rewardRows[0].points);

      if (session.status === 'active') {
        status = 'active';
        remainingSeconds = Math.max(
          0,
          Number(session.ends_ts) - now
        );
      } else if (now < Number(session.cooldown_ts)) {
        status = 'cooldown';
        remainingSeconds = Number(session.cooldown_ts) - now;
      }
    }

    await connection.commit();

    return res.json({
      success: true,
      status,
      eptBalance: Number(balances[0].ept_balance),
      sessionPoints,
      sessions: Number(statsRows[0].sessions),
      totalTimeSeconds: Number(statsRows[0].total_time_seconds),
      remainingSeconds,
      sessionId: session?.id || null
    });
  } catch (err) {
    await connection.rollback();
    console.error('Mining status error:', err);
    return res.status(500).json({
      error: 'Unable to load mining status.'
    });
  } finally {
    connection.release();
  }
});

// START A NEW MINING SESSION

app.post('/api/mining/start', verifyToken, async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [users] = await connection.query(
      'SELECT id FROM users WHERE id = ? FOR UPDATE',
      [req.user.id]
    );

    if (!users.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'User not found.' });
    }

    const { session, now } = await settleMiningSession(
      connection,
      req.user.id
    );

    if (session && session.status === 'active') {
      await connection.rollback();
      return res.status(400).json({
        error: 'Your mining session is already active.'
      });
    }

    if (session && now < Number(session.cooldown_ts)) {
      await connection.rollback();
      return res.status(400).json({
        error: 'Your mining energy is recharging. Please wait.'
      });
    }

    await connection.query(
      `INSERT INTO mining_sessions
       (user_id, started_at, ends_at, cooldown_ends_at,
        status, last_rewarded_at)
       VALUES (
         ?, NOW(),
         DATE_ADD(NOW(), INTERVAL ${MINING_DURATION_HOURS} HOUR),
         DATE_ADD(
           NOW(),
           INTERVAL ${MINING_DURATION_HOURS + MINING_COOLDOWN_HOURS} HOUR
         ),
         'active', NOW()
       )`,
      [req.user.id]
    );

    const [newRows] = await connection.query(
      `SELECT id,
              UNIX_TIMESTAMP(started_at) AS started_ts,
              UNIX_TIMESTAMP(ends_at) AS ends_ts
       FROM mining_sessions
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 1`,
      [req.user.id]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Mining session started!',
      session: newRows[0]
    });
  } catch (err) {
    await connection.rollback();
    console.error('Start mining error:', err);
    return res.status(500).json({
      error: 'Unable to start mining session.'
    });
  } finally {
    connection.release();
  }
});

// CONVERT EPT TO MAIN EARN PLAZA WALLET

app.post('/api/mining/convert', verifyToken, async (req, res) => {
  const connection = await db.getConnection();

  try {
    const amount = Number(req.body.amount);

    if (
      !Number.isSafeInteger(amount) ||
      amount < MIN_EPT_CONVERSION ||
      amount % MIN_EPT_CONVERSION !== 0
    ) {
      return res.status(400).json({
        error: 'Enter a valid amount in multiples of 100 EPT. Minimum is 100 EPT.'
      });
    }

    // Convert EPT to USD cents without floating-point rounding.
    const creditCents = amount / 100;
    const walletCredit = (creditCents / 100).toFixed(2);

    await connection.beginTransaction();

    // Lock user account to prevent simultaneous conversions.
    const [users] = await connection.query(
      `SELECT id, ept_balance, balance
       FROM users
       WHERE id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (!users.length) {
      await connection.rollback();
      return res.status(404).json({
        error: 'User not found.'
      });
    }

    // Credit any mining rewards already earned.
    await settleMiningSession(connection, req.user.id);

    // Deduct EPT only if the user has sufficient balance.
    const [deduction] = await connection.query(
      `UPDATE users
       SET ept_balance = ept_balance - ?
       WHERE id = ?
       AND ept_balance >= ?`,
      [amount, req.user.id, amount]
    );

    if (deduction.affectedRows !== 1) {
      await connection.rollback();
      return res.status(400).json({
        error: 'Insufficient EPT balance.'
      });
    }

    // Credit the main wallet.
    await connection.query(
      `UPDATE users
       SET balance = balance + ?
       WHERE id = ?`,
      [walletCredit, req.user.id]
    );

    // Record EPT deduction.
    await connection.query(
      `INSERT INTO ept_transactions
       (user_id, amount, type, description)
       VALUES (?, ?, 'conversion', ?)`,
      [
        req.user.id,
        -amount,
        `Converted ${amount} EPT to main wallet`
      ]
    );

    // Record main wallet credit.
    await connection.query(
      `INSERT INTO transactions
       (user_id, type, amount, fee, description, status)
       VALUES (?, 'ept_conversion', ?, 0, ?, 'completed')`,
      [
        req.user.id,
        walletCredit,
        `Converted ${amount} EPT to $${walletCredit} main wallet balance`
      ]
    );

    const [updatedBalances] = await connection.query(
      `SELECT ept_balance, balance
       FROM users
       WHERE id = ?`,
      [req.user.id]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: 'EPT converted successfully!',
      convertedEPT: amount,
      walletCredit: Number(walletCredit),
      eptBalance: Number(updatedBalances[0].ept_balance),
      mainBalance: Number(updatedBalances[0].balance),
      conversionRate: EPT_CONVERSION_RATE
    });

  } catch (err) {
    await connection.rollback();
    console.error('EPT conversion error:', err);

    return res.status(500).json({
      error: 'Unable to complete EPT conversion.'
    });
  } finally {
    connection.release();
  }
});

// GET MINING HISTORY

app.get('/api/mining/history', verifyToken, async (req, res) => {
  try {
    const [history] = await db.query(
      `SELECT
         s.id,
         s.started_at,
         s.ends_at,
         s.cooldown_ends_at,
         s.status,
         COALESCE(
           (SELECT SUM(e.amount)
            FROM ept_transactions e
            WHERE e.user_id = s.user_id
            AND e.description = CONCAT('Mining session #', s.id)),
           0
         ) AS points_earned
       FROM mining_sessions s
       WHERE s.user_id = ?
       ORDER BY s.id DESC
       LIMIT 30`,
      [req.user.id]
    );

    return res.json({
      success: true,
      history
    });
  } catch (err) {
    console.error('Mining history error:', err);
    return res.status(500).json({
      error: 'Unable to load mining history.'
    });
  }
});


// --- SERVE FRONTEND IN PRODUCTION ---

app.use(express.static(path.join(__dirname, 'dist')));

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// --- LISTEN ---

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
