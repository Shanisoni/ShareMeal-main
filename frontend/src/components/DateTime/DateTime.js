const format = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export default function DateTime({ date }) {
  return <time dateTime={date}>{format.format(new Date(date))}</time>;
}
