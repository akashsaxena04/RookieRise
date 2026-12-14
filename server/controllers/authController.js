const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
};

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp) {
    return crypto
        .createHmac('sha256', process.env.OTP_HASH_SECRET || process.env.JWT_SECRET || 'secret')
        .update(String(otp).trim())
        .digest('hex');
}

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    })[ch]);
}

exports.register = async (req, res) => {
    try {
        const { email, password, name, type } = req.body;

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = await User.create({
            email,
            password: hashedPassword,
            name,
            type
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            type: user.type,
            profilePicture: user.profilePicture,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                type: user.type,
                profilePicture: user.profilePicture,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Forgot Password (Legacy Token Link)
exports.forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
        
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpire = Date.now() + 3600000;
        await user.save();

        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
        
        try {
            const sendEmail = require('../utils/sendEmail');
            await sendEmail({
                email: user.email,
                subject: 'Password Reset Token',
                message: `You requested a password reset. Please go to this link to reset your password: \n\n ${resetUrl}`
            });
            res.status(200).json({ message: 'Email sent' });
        } catch (err) {
            console.error(err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
            return res.status(500).json({ message: err.message || 'Email could not be sent' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Reset Password (Legacy Token Link)
exports.resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        
        const user = await User.findOne({
            _id: decoded.id,
            resetPasswordToken: token,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Step 1: Send 6-digit OTP via Gmail for Forgot Password
exports.sendForgotPasswordOtp = async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email address is required.' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: 'No account found with that email address.' });
        }

        const now = Date.now();
        if (user.resetOtpLastSentAt) {
            const elapsed = now - new Date(user.resetOtpLastSentAt).getTime();
            if (elapsed < OTP_RESEND_COOLDOWN_MS) {
                const remaining = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
                return res.status(429).json({
                    success: false,
                    message: `Please wait ${remaining} seconds before requesting another OTP.`,
                    retryAfter: remaining,
                });
            }
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        user.resetOtpHash = hashOtp(otp);
        user.resetOtpExpire = new Date(now + OTP_EXPIRY_MS);
        user.resetOtpAttempts = 0;
        user.resetOtpLastSentAt = new Date(now);
        await user.save();

        const safeName = escapeHtml(user.name || 'there');

        try {
            const sendEmail = require('../utils/sendEmail');
            await sendEmail({
                email: user.email,
                subject: 'Your RookieRise Password Reset OTP',
                message: `Hello ${user.name || 'there'},\n\nYour RookieRise password reset OTP is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not request a password reset, you can safely ignore this email.`,
                html: `
                  <div style="font-family:Arial,sans-serif;padding:28px;background:#fbf7f8;color:#241a1e">
                    <div style="max-width:480px;margin:auto;padding:28px;background:#ffffff;border:1px solid #e9dde1;border-radius:14px">
                      <h2 style="margin:0 0 8px;color:#7a1f3d">RookieRise</h2>
                      <h3 style="margin:0 0 14px;color:#241a1e">Password Reset Code</h3>
                      <p style="font-size:14px;line-height:1.6">Hello ${safeName},</p>
                      <p style="font-size:14px;line-height:1.6">Use the 6-digit OTP below to reset your RookieRise password:</p>
                      <div style="margin:20px 0;padding:18px;background:#f8e4ea;border:1px solid #e9dde1;border-radius:10px;text-align:center;font-size:30px;font-weight:bold;letter-spacing:10px;color:#7a1f3d">
                        ${otp}
                      </div>
                      <p style="font-size:13px;color:#665c61">This code expires in <strong>10 minutes</strong>.</p>
                      <p style="font-size:12px;color:#71636a">If you did not request a password reset, ignore this email.</p>
                    </div>
                  </div>
                `,
            });

            return res.status(200).json({
                success: true,
                message: 'OTP sent to your email address.',
                expiresIn: 600,
                resendAfter: 60,
            });
        } catch (emailErr) {
            console.error('Forgot password OTP delivery error:', emailErr.message);
            user.resetOtpHash = undefined;
            user.resetOtpExpire = undefined;
            user.resetOtpAttempts = 0;
            user.resetOtpLastSentAt = undefined;
            await user.save();

            return res.status(502).json({
                success: false,
                message: emailErr.message || 'Unable to send OTP email. Please check Gmail SMTP configuration.',
            });
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Step 2: Verify 6-digit OTP before setting new password
exports.verifyResetOtp = async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const otp = String(req.body.otp || '').trim();

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({ success: false, message: 'Valid email and 6-digit OTP are required.' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.resetOtpHash || !user.resetOtpExpire) {
            return res.status(400).json({ success: false, message: 'No active OTP found. Please request a new code.' });
        }

        if (new Date(user.resetOtpExpire).getTime() <= Date.now()) {
            return res.status(400).json({ success: false, message: 'This OTP has expired. Please request a new code.' });
        }

        if (user.resetOtpAttempts >= MAX_OTP_ATTEMPTS) {
            return res.status(429).json({ success: false, message: 'Too many incorrect attempts. Please request a new OTP.' });
        }

        const providedHash = Buffer.from(hashOtp(otp), 'hex');
        const storedHash = Buffer.from(user.resetOtpHash, 'hex');
        const isMatch = providedHash.length === storedHash.length && crypto.timingSafeEqual(providedHash, storedHash);

        if (!isMatch) {
            user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
            await user.save();
            return res.status(400).json({ success: false, message: 'Invalid OTP. Please check the code and try again.' });
        }

        return res.status(200).json({ success: true, message: 'OTP verified.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Step 3: Reset Password using verified OTP
exports.resetPasswordWithOtp = async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const otp = String(req.body.otp || '').trim();
        const password = String(req.body.password || '');

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({ success: false, message: 'Valid email and 6-digit OTP are required.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.resetOtpHash || !user.resetOtpExpire) {
            return res.status(400).json({ success: false, message: 'No active OTP found. Please request a new code.' });
        }

        if (new Date(user.resetOtpExpire).getTime() <= Date.now()) {
            return res.status(400).json({ success: false, message: 'This OTP has expired. Please request a new code.' });
        }

        if (user.resetOtpAttempts >= MAX_OTP_ATTEMPTS) {
            return res.status(429).json({ success: false, message: 'Too many incorrect attempts. Please request a new OTP.' });
        }

        const providedHash = Buffer.from(hashOtp(otp), 'hex');
        const storedHash = Buffer.from(user.resetOtpHash, 'hex');
        const isMatch = providedHash.length === storedHash.length && crypto.timingSafeEqual(providedHash, storedHash);

        if (!isMatch) {
            user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
            await user.save();
            return res.status(400).json({ success: false, message: 'Invalid OTP.' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        user.resetOtpHash = undefined;
        user.resetOtpExpire = undefined;
        user.resetOtpAttempts = 0;
        user.resetOtpLastSentAt = undefined;
        await user.save();

        return res.status(200).json({ success: true, message: 'Password reset successful!' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
