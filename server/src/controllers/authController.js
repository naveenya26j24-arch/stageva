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
