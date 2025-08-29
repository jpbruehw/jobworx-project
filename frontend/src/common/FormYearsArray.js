const formYearsArray = () => {
  const currentYear = new Date().getFullYear();
  const yearsArray = [];

  for (let year = currentYear; year >= currentYear - 100; year--) {
    yearsArray.push(year);
  }

  yearsArray.unshift("--");

  return yearsArray;
};
export default formYearsArray;
