export const convertToRomanNumerals = (number) => {
 const romanNumerals = [
   "",
   "I",
   "II",
   "III",
 ];
 return romanNumerals[number - 1] || "";
};