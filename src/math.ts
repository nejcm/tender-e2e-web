export const add = (a: number, b: number) => a + b;
export const multiply = (a: number, b: number) => a * b;
export const subtract = (a: number, b: number) => a - b;

export const divide = (a: number, b: number) => {
  if (b === 0) throw new Error("Division by zero");
  return a / b;
};

export const roundB = (x: number) => {
  const integer = Math.trunc(x);
  if (Math.abs(x - integer) !== 0.5) return Math.round(x);
  return integer % 2 === 0 ? integer : integer + Math.sign(x);
};
