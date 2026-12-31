const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function Price({ price }) {
  return (
    <span className="numbers">
      {price === 0 ? 'Free' : dollars.format(price)}
    </span>
  );
}
