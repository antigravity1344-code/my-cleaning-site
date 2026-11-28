const civilDate = new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn', {
  timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit',
});
const displayDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

export function bookingDates(now = new Date()) {
  const wall = Object.fromEntries(civilDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return [0, 1, 2, 3, 7].map(offset => {
    const date = new Date(Date.UTC(Number(wall.year), Number(wall.month) - 1, Number(wall.day) + offset, 12));
    const parts = Object.fromEntries(displayDate.formatToParts(date).map(({ type, value }) => [type, value]));
    return {
      id: date.toISOString().slice(0, 10),
      weekday: parts.weekday,
      date: [parts.day, parts.month, parts.year].join(' '),
    };
  });
}
