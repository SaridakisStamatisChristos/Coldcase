/** The case board: cards you can drag, and red string between them. */
import { h } from './dom';
import type { Pin, Progress } from './store';

export const BOARD_W = 1500;
export const BOARD_H = 1100;
const CARD_W = 148;
const CARD_H = 176;

export interface CardFace {
  label: string;
  picture: () => HTMLCanvasElement;
  struck: boolean;
}

export class Board {
  readonly element: HTMLElement;
  private readonly surface = h('div', { class: 'cork', style: `width:${BOARD_W}px;height:${BOARD_H}px` });
  private readonly threads = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  private from: string | null = null;
  private tying = false;
  private readonly tieButton: HTMLButtonElement;
  private readonly status = h('p', { class: 'hint', 'aria-live': 'polite' });

  constructor(
    private readonly progress: Progress,
    private readonly face: (id: string) => CardFace | null,
    private readonly open: (id: string) => void,
    private readonly saved: () => void,
    addEveryone: () => void,
  ) {
    this.threads.setAttribute('width', String(BOARD_W));
    this.threads.setAttribute('height', String(BOARD_H));
    this.threads.setAttribute('aria-hidden', 'true');
    this.tieButton = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => this.tie(!this.tying) }, 'Tie string');
    const scroller = h('div', { class: 'corkframe scroll', tabindex: '0', 'aria-label': 'Case board' }, this.surface);
    this.element = h('section', { class: 'page board' },
      h('div', { class: 'row' },
        h('h2', {}, 'Case board'),
        h('div', { class: 'row tight' }, this.tieButton, h('button', { type: 'button', onclick: () => { addEveryone(); this.draw(); this.say(); } }, 'Pin everyone')),
      ),
      this.status,
      scroller,
    );
    this.draw();
    this.say();
  }

  private say(text?: string): void {
    this.status.textContent = text ??
      (this.progress.pins.length === 0
        ? 'Nothing here yet. Open any clue or person and choose “Pin to board”.'
        : this.tying ? 'Tap two cards to join them. Tap a joined pair again to cut the string.' : 'Drag cards to arrange them. Tap one to open it.');
  }
  private tie(on: boolean): void {
    this.tying = on;
    this.from = null;
    this.tieButton.setAttribute('aria-pressed', String(on));
    this.say();
    this.draw();
  }

  draw(): void {
    const { pins } = this.progress;
    this.surface.replaceChildren(this.threads);
    for (const pin of pins) {
      const face = this.face(pin.id);
      if (!face) continue;
      const card = h('button', {
        type: 'button',
        class: `card${face.struck ? ' struck' : ''}${this.from === pin.id ? ' held' : ''}`,
        style: `transform:translate(${pin.x}px,${pin.y}px) rotate(${((pin.id.charCodeAt(pin.id.length - 1) * 7) % 5) - 2}deg)`,
      }, face.picture(), h('span', {}, face.label));
      this.wire(card, pin);
      const off = h('button', { type: 'button', class: 'unpin', 'aria-label': `Take ${face.label} off the board`, style: `left:${pin.x + CARD_W - 20}px;top:${pin.y - 12}px`, onclick: () => this.remove(pin.id) }, '×');
      this.surface.append(card, off);
    }
    this.thread();
  }

  private remove(id: string): void {
    this.progress.pins = this.progress.pins.filter((p) => p.id !== id);
    this.progress.strings = this.progress.strings.filter((s) => !s.includes(id));
    this.saved();
    this.draw();
    this.say();
  }

  private thread(): void {
    const where = new Map(this.progress.pins.map((p) => [p.id, p]));
    this.threads.replaceChildren(
      ...this.progress.strings.flatMap(([a, b]) => {
        const [p, q] = [where.get(a), where.get(b)];
        if (!p || !q) return [];
        const [x0, y0, x1, y1] = [p.x + CARD_W / 2, p.y + 8, q.x + CARD_W / 2, q.y + 8];
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + Math.min(60, Math.hypot(x1 - x0, y1 - y0) * 0.12)} ${x1} ${y1}`);
        return [path];
      }),
    );
  }

  private wire(card: HTMLButtonElement, pin: Pin): void {
    let start: { x: number; y: number; px: number; py: number } | null = null;
    let moved = false;
    const place = (x: number, y: number): void => {
      pin.x = Math.round(Math.max(0, Math.min(BOARD_W - CARD_W, x)));
      pin.y = Math.round(Math.max(16, Math.min(BOARD_H - CARD_H, y)));
      card.style.transform = `translate(${pin.x}px,${pin.y}px)`;
      const off = card.nextElementSibling as HTMLElement | null;
      if (off) { off.style.left = `${pin.x + CARD_W - 20}px`; off.style.top = `${pin.y - 12}px`; }
      this.thread();
    };
    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, px: pin.x, py: pin.y };
      moved = false;
      card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', (e) => {
      if (!start) return;
      const [dx, dy] = [e.clientX - start.x, e.clientY - start.y];
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      card.classList.add('lifted');
      place(start.px + dx, start.py + dy);
    });
    const end = (): void => {
      if (moved) this.saved();
      start = null;
      card.classList.remove('lifted');
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
    card.addEventListener('click', () => {
      if (moved) {
        moved = false;
        return;
      }
      if (!this.tying) this.open(pin.id);
      else if (this.from === null) {
        this.from = pin.id;
        this.draw();
        this.say('Now tap the card at the other end.');
      } else {
        const [a, b] = [this.from, pin.id];
        this.from = null;
        if (a !== b) {
          const same = (s: [string, string]): boolean => s.includes(a) && s.includes(b);
          if (this.progress.strings.some(same)) this.progress.strings = this.progress.strings.filter((s) => !same(s));
          else this.progress.strings.push([a, b]);
          this.saved();
        }
        this.draw();
        this.say();
      }
    });
    card.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (!step) return;
      e.preventDefault();
      place(pin.x + step[0]!, pin.y + step[1]!);
      this.saved();
    });
  }
}

/** Put a card in the first free place. */
export function pinCard(progress: Progress, id: string): boolean {
  if (progress.pins.some((p) => p.id === id)) return false;
  for (let i = 0; ; i++) {
    const x = 20 + (i % 8) * 180;
    const y = 30 + Math.floor(i / 8) * 205;
    const full = y > BOARD_H - CARD_H;
    if (full || !progress.pins.some((p) => Math.abs(p.x - x) < 120 && Math.abs(p.y - y) < 150)) {
      progress.pins.push({ id, x: full ? 40 + (i * 37) % 900 : x, y: full ? 60 + (i * 53) % 700 : y });
      return true;
    }
  }
}
