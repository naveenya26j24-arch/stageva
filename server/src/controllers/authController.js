import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError } from '../middleware/validateRequest.js';

function isStrongPassword(password = '') {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export const checkEmailAvailability = asyncHandler(async (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!email) {
    throw createHttpError(400, 'Email query parameter is required');
  }

  const existing = await User.findOne({ email }).select('_id').lean();
  res.json({
    success: true,
    available: !existing,
    email,
  });
});

export const registerUser = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirmPassword = req.body.confirmPassword;

  if (name.length < 2) {
    throw createHttpError(400, 'Full name must be at least 2 characters');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createHttpError(400, 'Please enter a valid email address');
  }

  if (!isStrongPassword(password)) {
    throw createHttpError(
      400,
      'Password must be at least 8 characters and include uppercase, lowercase, and a number'
    );
  }

  if (confirmPassword !== undefined && password !== String(confirmPassword)) {
    throw createHttpError(400, 'Passwords do not match');
  }

  const existingUser = await User.findOne({ email }).lean();
  if (existingUser) {
    throw createHttpError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'user',
    onboardingCompleted: Boolean(req.body.onboardingCompleted),
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully. Please sign in.',
    data: user.toSafeJSON(),
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    throw createHttpError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw createHttpError(401, 'Invalid email or password');
  }
  if (!user.isActive) {
    throw createHttpError(403, 'This account has been suspended. Contact an administrator.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const token = signAuthToken(user);

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    token,
    expiresIn: env.jwtExpiresIn,
    data: user.toSafeJSON(),
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user.toSafeJSON(),
    session: {
      expiresAt: req.auth?.exp ? new Date(req.auth.exp * 1000).toISOString() : null,
    },
  });
});

export const logoutUser = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Signed out cleanly. Session cleared.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createHttpError(400, 'Please provide a valid email address');
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.json({
      success: true,
      message:
        'If an account exists for that email, a secure password reset link has been generated.',
    });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetPath = `/reset-password?token=${rawToken}`;

  return res.json({
    success: true,
    message:
      'Password reset link generated. Use the link within 15 minutes to set a new password.',
    ...(env.nodeEnv !== 'production'
      ? {
          resetToken: rawToken,
          resetPath,
        }
      : {}),
  });
});

export const verifyResetToken = asyncHandler(async (req, res) => {
  const rawToken = String(req.params.token || '').trim();
  if (!rawToken) {
    throw createHttpError(400, 'Reset token is required');
  }

  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('email name');

  if (!user) {
    throw createHttpError(400, 'Password reset link is invalid or has expired');
  }

  return res.json({
    success: true,
    valid: true,
    email: user.email,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const rawToken = String(req.params.token || '').trim();
  const password = String(req.body.password || '');
  const confirmPassword = req.body.confirmPassword;

  if (!rawToken) {
    throw createHttpError(400, 'Reset token is required');
  }

  if (!isStrongPassword(password)) {
    throw createHttpError(
      400,
      'New password must be at least 8 characters and include uppercase, lowercase, and a number'
    );
  }

  if (confirmPassword !== undefined && password !== String(confirmPassword)) {
    throw createHttpError(400, 'New password and confirmation do not match');
  }

  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw createHttpError(400, 'Password reset link is invalid or has expired');
  }

  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  return res.json({
    success: true,
    message: 'Password has been reset successfully. You can now sign in.',
  });
});
