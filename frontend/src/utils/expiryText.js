/** "4-6" becomes "4-6 hours". Text that already has a unit stays as it is. */
export const expiryText = time => {
  const value = String(time ?? '').trim();
  return /[a-z]/i.test(value) ? value : `${value} hours`;
};
