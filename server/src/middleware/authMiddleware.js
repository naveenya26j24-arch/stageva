import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { asyncHandler } from './errorHandler.js';
import { createHttpError } from './validateRequest.js';

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return '';
  }
  return authHeader.slice(7).trim();
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw createHttpError(401, 'Authentication required. Please sign in.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw createHttpError(401, 'Your session has expired. Please sign in again.');
    }
    throw createHttpError(401, 'Invalid authentication token.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw createHttpError(401, 'User account no longer exists.');
  }
  if (!user.isActive) {
    throw createHttpError(403, 'Your account has been suspended by an administrator.');
  }

  req.user = user;
  req.auth = decoded;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive) {
      req.user = user;
      req.auth = decoded;
    }
  } catch {
    // Proceed unauthenticated for optional routes
  }

  return next();
});

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(createHttpError(401, 'Authentication required.'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(createHttpError(403, 'Administrator access required for this operation.'));
      return;
    }
    next();
  };
}

export const requireAdmin = requireRole('admin');
