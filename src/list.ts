// shortcut: quadratic, switch to a Set when lists grow past a few hundred items
export const unique = <T>(xs: T[]) => xs.filter((x, i) => xs.indexOf(x) === i);
