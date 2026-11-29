const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour12: false,
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});
const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatLongDate(date: string) {
  return longDateFormatter.format(new Date(date));
}

function formatShortDate(date: string) {
  return shortDateFormatter.format(new Date(date));
}

function formatNairaShort(kobo: number) {
  if (kobo === 0) return "₦0";
  return "₦" + kobo / 100000 + "k";
}

function formatDate(date: string) {
  return dateFormatter.format(new Date(date));
}

function formatDateTime(date: string) {
  return dateTimeFormatter.format(new Date(date));
}

function formatNaira(kobo: number) {
  return nairaFormatter.format(kobo / 100);
}

function captilaze(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function getInitials(firstName: string, lastName: string) {
  return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
}

export {
  formatDate,
  formatDateTime,
  formatNaira,
  captilaze,
  getInitials,
  formatLongDate,
  formatShortDate,
  formatNairaShort,
};
