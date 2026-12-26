// Returns the sum of a and b.
export const add = (a: number, b: number) => a + b;
// Returns the product of a and b.
export const multiply = (a: number, b: number) => a * b;
// Returns a minus b.
export const subtract = (a: number, b: number) => a - b;

// Returns a divided by b; throws if b is zero.
export const divide = (a: number, b: number) => {
  if (b === 0) throw new Error("Division by zero");
  return a / b;
};
