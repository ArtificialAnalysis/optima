export function selectedInset(
  item: { left: number; top: number; width: number; height: number },
  list: { width: number; height: number }
) {
  const right = list.width - item.left - item.width;
  const bottom = list.height - item.top - item.height;
  return `inset(${item.top}px ${right}px ${bottom}px ${item.left}px round var(--seg-radius))`;
}

export function stepOption(enabled: readonly boolean[], from: number, step: 1 | -1): number | null {
  const count = enabled.length;
  for (let offset = 1; offset <= count; offset++) {
    const index = (((from + step * offset) % count) + count) % count;
    if (enabled[index]) return index;
  }
  return null;
}
