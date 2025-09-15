/**
 * Converts English numbers to Arabic/Dari numbers
 * @param {string} number - The number to convert
 * @returns {string} The converted number in Arabic/Dari format
 */
export const convertToArabicNumbers = (number) => {
  if (!number) return '';
  
  const arabicNumbers = {
    '0': '٠',
    '1': '١',
    '2': '٢',
    '3': '٣',
    '4': '٤',
    '5': '٥',
    '6': '٦',
    '7': '٧',
    '8': '٨',
    '9': '٩'
  };

  return number.toString().replace(/[0-9]/g, match => arabicNumbers[match]);
}; 