function isLeap(year) {
  if (year % 400 === 0) {
    return "Leap year.";
  }

  if (year % 100 === 0) {
    return "Not leap year.";
  }

  if (year % 4 === 0) {
    return "Leap year.";
  }

  return "Not leap year.";
}
