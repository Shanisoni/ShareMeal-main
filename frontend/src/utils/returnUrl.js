/** Only pages of this website are allowed, never a link to another one. */
export const safeReturnUrl = url =>
  url && /^\/(?![/\\])/.test(url) ? url : '/';

export const withReturnUrl = (path, returnUrl) =>
  returnUrl ? `${path}?returnUrl=${encodeURIComponent(returnUrl)}` : path;
