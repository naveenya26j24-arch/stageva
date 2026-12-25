import { User } from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError } from '../middleware/validateRequest.js';
import { isCloudinaryConfigured, uploadProfileImage } from '../config/cloudinary.js';

function isStrongPassword(password = '') {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user.toSafeJSON(),
    meta: {
      cloudinaryEnabled: isCloudinaryConfigured(),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const name = String(req.body.name ?? req.user.name).trim();
  const email = String(req.body.email ?? req.user.email).trim().toLowerCase();
  const bio = String(req.body.bio ?? req.user.bio ?? '').trim();

  if (name.length < 2) {
    throw createHttpError(400, 'Name must be at least 2 characters');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createHttpError(400, 'Please enter a valid email address');
  }

  if (email !== req.user.email) {
    const duplicate = await User.findOne({ email, _id: { $ne: req.user._id } }).lean();
    if (duplicate) {
      throw createHttpError(409, 'Another account is already using this email address');
    }
  }

  req.user.name = name;
  req.user.email = email;
  req.user.bio = bio.slice(0, 280);
  if (typeof req.body.onboardingCompleted === 'boolean') {
    req.user.onboardingCompleted = req.body.onboardingCompleted;
  }

  await req.user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: req.user.toSafeJSON(),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const confirmNewPassword = String(req.body.confirmNewPassword || '');

  if (!currentPassword || !newPassword) {
    throw createHttpError(400, 'Current password and new password are required');
  }

  const userWithPass = await User.findById(req.user._id).select('+password');
  const isCurrentValid = await userWithPass.comparePassword(currentPassword);
  if (!isCurrentValid) {
    throw createHttpError(401, 'Current password is incorrect');
  }

  if (!isStrongPassword(newPassword)) {
    throw createHttpError(
      400,
      'New password must be at least 8 characters and include uppercase, lowercase, and a number'
    );
  }

  if (newPassword !== confirmNewPassword) {
    throw createHttpError(400, 'New password and confirmation do not match');
  }

  userWithPass.password = newPassword;
  await userWithPass.save();

  res.json({
    success: true,
    message: 'Password updated successfully',
  });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw createHttpError(400, 'Please choose an image file to upload');
  }

  const uploaded = await uploadProfileImage(req.file.buffer, req.file.mimetype);
  req.user.avatarUrl = uploaded.url;
  req.user.avatarPublicId = uploaded.publicId;
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile picture updated',
    storageProvider: uploaded.provider,
    data: req.user.toSafeJSON(),
  });
});
