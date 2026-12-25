export const ONBOARDING_STORAGE_KEY = 'stageva_onboarding_completed';
export const AUTH_TOKEN_STORAGE_KEY = 'stageva_token';
export const AUTH_USER_STORAGE_KEY = 'stageva_user';
export const SPLASH_SESSION_KEY = 'stageva_splash_seen';

export function hasCompletedOnboarding() {
  try {
    return localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOnboardingCompleted(completed = true) {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, completed ? 'true' : 'false');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function isUserAuthenticated() {
  return Boolean(getStoredToken());
}

/**
 * Resolve post-splash destination based on onboarding completion and login state.
 * Falls back safely to '/' if a target route is not yet registered.
 */
export function resolvePostSplashRoute({
  onboardingEnabled = false,
  authEnabled = false,
} = {}) {
  const onboarded = hasCompletedOnboarding();
  const authenticated = isUserAuthenticated();

  if (!onboarded && onboardingEnabled) {
    return '/onboarding';
  }

  if (!authenticated && authEnabled) {
    return '/login';
  }

  return '/';
}
