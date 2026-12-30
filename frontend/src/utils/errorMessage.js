/** Turns a failed request into a sentence for the visitor. */
export const errorMessage = error => {
  const message = error?.response?.data?.message;
  if (message) return message;
  if (error?.response) return 'Something went wrong, please try again';
  return 'ShareMeal is not reachable. Check your internet and try again';
};
