// Each algorithm sorts a copy of the shelf and records what it did, so the page can replay it.
// Steps: { cmp: [a, b], first } compares two books; { order, carry } is the shelf after a move.
// carry is how many books sit off the shelf, on the norry, at that moment.
const run = {
  insertion(a, before, log) {
    for (let i = 1; i < a.length; i++) {
      const book = a[i];
      let j = i;
      while (j > 0 && before(book, a[j - 1], 1)) {
        a[j] = a[j - 1];
        a[j - 1] = book;
        j--;
        log(a, 1);
      }
    }
  },
  selection(a, before, log) {
    for (let i = 0; i < a.length - 1; i++) {
      let best = i;
      for (let j = i + 1; j < a.length; j++) if (before(a[j], a[best], 0)) best = j;
      if (best !== i) {
        [a[i], a[best]] = [a[best], a[i]];
        log(a, 1);
      }
    }
  },
  quick(a, before, log, lo = 0, hi = a.length - 1) {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    if (mid !== hi) {
      [a[mid], a[hi]] = [a[hi], a[mid]];
      log(a, 1);
    }
    let p = lo;
    for (let i = lo; i < hi; i++)
      if (before(a[i], a[hi], 0)) {
        if (i !== p) {
          [a[i], a[p]] = [a[p], a[i]];
          log(a, 1);
        }
        p++;
      }
    if (p !== hi) {
      [a[p], a[hi]] = [a[hi], a[p]];
      log(a, 1);
    }
    run.quick(a, before, log, lo, p - 1);
    run.quick(a, before, log, p + 1, hi);
  },
  merge(a, before, log, lo = 0, hi = a.length - 1) {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    run.merge(a, before, log, lo, mid);
    run.merge(a, before, log, mid + 1, hi);
    const left = a.slice(lo, mid + 1),
      right = a.slice(mid + 1, hi + 1),
      size = hi - lo + 1;
    let k = lo;
    while (left.length && right.length) {
      const takeRight = before(right[0], left[0], size);
      a[k++] = (takeRight ? right : left).shift();
      if (takeRight) log([...a.slice(0, k), ...left, ...right, ...a.slice(hi + 1)], size);
    }
    for (const b of [...left, ...right]) a[k++] = b;
  },
};
export const NAMES = {
  insertion: "Insertion sort",
  selection: "Selection sort",
  quick: "Quick sort",
  merge: "Merge sort",
};
export function sort(kind, items, compare) {
  const a = [...items],
    steps = [];
  let count = 0;
  run[kind](
    a,
    (x, y, carry) => {
      count++;
      const first = compare(x, y) < 0;
      steps.push({ cmp: [x, y], first, carry, count });
      return first;
    },
    (order, carry) => steps.push({ order: [...order], carry, count }),
  );
  return { result: a, steps, count };
}
