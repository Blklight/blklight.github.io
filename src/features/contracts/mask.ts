/** Only the last 4 letters or digits stay, as in the seal (API `contracts.seal.ts`). */
export const maskDocument = (formatted: string) => {
  const total = formatted.replace(/[^0-9A-Za-z]/g, "").length;
  let seen = 0;
  return formatted.replace(/[0-9A-Za-z]/g, (c) =>
    ++seen > total - 4 ? c : "•",
  );
};
