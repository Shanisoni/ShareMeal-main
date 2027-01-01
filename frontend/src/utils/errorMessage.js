/** An error whose own message is meant for the person using the website. */
export class FriendlyError extends Error {}

/** Turns a failed request into a sentence for the visitor. */
export const errorMessage = error => {
  if (error instanceof FriendlyError) return error.message;
  const message = error?.response?.data?.message;
  if (message) return message;
  if (error?.response) return 'Something went wrong, please try again';
  return 'ShareMeal is not reachable. Check your internet and try again';
};
