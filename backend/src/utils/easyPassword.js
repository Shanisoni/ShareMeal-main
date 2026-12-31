import { dictionary } from '@zxcvbn-ts/language-common';

// The passwords people use most. Attackers try these first.
const COMMON = new Set(dictionary['passwords-common']);

// "sunshine2024" is as easy to guess as "sunshine".
const FEW_EXTRA = 4;

/** True for "Password123!", "1111111111" or the person's own name or email. */
export const isEasyPassword = (password, personal = []) => {
  const value = password.toLowerCase();
  const word = value.replace(/^[^a-z]+|[^a-z]+$/g, '');
  const hasFewExtra = value.length - word.length <= FEW_EXTRA;

  if (COMMON.has(value) || (hasFewExtra && COMMON.has(word))) return true;
  if (new Set(value).size < 4) return true;

  return ['sharemeal', ...personal]
    .map(own => own.toLowerCase())
    .some(own => value.includes(own) && value.length - own.length <= FEW_EXTRA);
};
