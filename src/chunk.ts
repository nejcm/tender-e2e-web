export const chunk = <T>(xs: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += size) out.push(xs.slice(i, i + size));
  return out;
};

export const median = (xs: number[]) => [...xs].sort()[Math.floor(xs.length / 2)];
