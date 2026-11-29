export const isValidEventDate = (date: unknown): boolean => {
  return (
    typeof date === "string" &&
    !isNaN(Date.parse(date)) &&
    date.includes("T")
  );
};

export const validate_price = (price: number) => {
  if (price! == undefined && (!Number.isFinite(price) || price < 0)) {
    return false;
  }

  return true;
};
