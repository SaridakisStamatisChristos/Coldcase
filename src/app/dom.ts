/** Just enough to build a page by hand. Text always goes in as text. */
type Child = Node | string | null | false | undefined;
type Props = Record<string, unknown>;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value as EventListener);
    else if (name === 'style') node.style.cssText = String(value);
    else if (name === 'text') node.textContent = String(value);
    else node.setAttribute(name, value === true ? '' : String(value));
  }
  for (const child of children.flat()) if (child) node.append(child);
  return node;
}

/** A canvas that stays sharp: `size` in CSS pixels, square, drawn once. */
export function picture(size: number, draw: (c: CanvasRenderingContext2D, px: number) => void, props: Props = {}): HTMLCanvasElement {
  const ratio = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1));
  const canvas = h('canvas', { width: Math.round(size * ratio), height: Math.round(size * ratio), 'aria-hidden': 'true', ...props });
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  draw(canvas.getContext('2d')!, canvas.width);
  return canvas;
}
