export const chunk = <T>(xs: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += size) out.push(xs.slice(i, i + size));
  return out;
};

export const sum = (xs: number[]) => xs.reduce((total, x) => total + x, 0);

export const median = (xs: number[]) => [...xs].sort()[Math.floor(xs.length / 2)];
