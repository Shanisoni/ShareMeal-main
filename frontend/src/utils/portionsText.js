export const portionsText = portions => {
  if (portions === 0) return 'All gone';
  return portions === 1 ? '1 portion left' : `${portions} portions left`;
};
