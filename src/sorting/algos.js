export const SORTS = {
  Bubble: function* (arr, setState) {
    const a = arr.slice();
    const n = a.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        setState({ compare: [j, j + 1] });
        yield;
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          setState({ swap: [j, j + 1], array: a.slice() });
          yield;
        }
      }
      setState({ sorted: n - i - 1 });
      yield;
    }
    setState({ array: a.slice(), sorted: 0 });
  },
  Insertion: function* (arr, setState) {
    const a = arr.slice();
    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;
      setState({ active: i });
      yield;
      while (j >= 0 && a[j] > key) {
        setState({ compare: [j, i] });
        yield;
        a[j + 1] = a[j];
        setState({ array: a.slice(), shift: [j, j + 1] });
        yield;
        j--;
      }
      a[j + 1] = key;
      setState({ array: a.slice() });
      yield;
    }
    setState({ array: a.slice() });
  },
  Merge: function* (arr, setState) {
    const a = arr.slice();
    function* mergeSort(l, r) {
      if (r - l <= 1) return;
      const m = (l + r) >> 1;
      yield* mergeSort(l, m);
      yield* mergeSort(m, r);
      const left = a.slice(l, m);
      const right = a.slice(m, r);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        setState({ compare: [l + i, m + j] });
        yield;
        if (left[i] <= right[j]) a[k++] = left[i++];
        else a[k++] = right[j++];
        setState({ array: a.slice() });
        yield;
      }
      while (i < left.length) { a[k++] = left[i++]; setState({ array: a.slice() }); yield; }
      while (j < right.length) { a[k++] = right[j++]; setState({ array: a.slice() }); yield; }
    }
    yield* mergeSort(0, a.length);
    setState({ array: a.slice() });
  },
  Quick: function* (arr, setState) {
    const a = arr.slice();
    function* qsort(l, r) {
      if (l >= r) return;
      const pivot = a[r];
      setState({ pivot: r });
      yield;
      let i = l;
      for (let j = l; j < r; j++) {
        setState({ compare: [j, r] });
        yield;
        if (a[j] < pivot) {
          [a[i], a[j]] = [a[j], a[i]];
          setState({ array: a.slice(), swap: [i, j] });
          yield;
          i++;
        }
      }
      [a[i], a[r]] = [a[r], a[i]];
      setState({ array: a.slice(), swap: [i, r] });
      yield;
      yield* qsort(l, i - 1);
      yield* qsort(i + 1, r);
    }
    yield* qsort(0, a.length - 1);
    setState({ array: a.slice() });
  },
};
