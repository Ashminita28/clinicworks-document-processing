export const calculateAge = (dob: string, onDate: string): number | null => {
  const [birthYear, birthMonth, birthDay] = dob.split("-").map(Number);
  const [year, month, day] = onDate.split("-").map(Number);
  const hadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);
  const age = year - birthYear - (hadBirthday ? 0 : 1);
  return age >= 0 ? age : null;
};
