/* What the room does when somebody goes on without having chosen one of the three on the table (TablePick.tsx): the crew turns
   round, the room gives and springs back, and the three jump one by one. */
import { calm } from '../hero/clock';

/* one of the three puts itself forward: a small hop where it stands */
const HOP: Keyframe[] = [
  { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(.3,0,.6,1)' },
  { transform: 'translateY(1.5%) scale(1.07,.92)', offset: .18, easing: 'cubic-bezier(.2,.8,.3,1)' },
  { transform: 'translateY(-13%) scale(.97,1.05) rotate(-4deg)', offset: .5, easing: 'cubic-bezier(.5,0,.8,.4)' },
  { transform: 'translateY(1%) scale(1.05,.95)', offset: .8, easing: 'cubic-bezier(.3,0,.5,1)' },
  { transform: 'translateY(0) scale(1)' }
];

/** The crew turns round to the visitor, one after the other, or back to the table. (The engine draws each of them as `init`
    says, engine/site.js, pose.) */
export function face(room: HTMLElement, front: boolean) {
  room.querySelectorAll<HTMLElement & { actor?: { init: number } }>('.member').forEach((m, i) => window.setTimeout(() => {
    if (!m.actor) return;
    m.actor.init = front ? 0 : +m.dataset.dir!;
    if (front && !calm()) m.animate([{ translate: '0 0' }, { translate: '0 -5%', offset: .4 }, { translate: '0 0' }], { duration: 360, easing: 'ease-out', composite: 'add' });
  }, i * 55));
}

/** The room is pulled the way the page wanted to go, and springs back; the three slide a little, and then jump one by one. */
export function lean(room: HTMLElement, three: (HTMLElement | null | undefined)[]) {
  const frame = room.closest<HTMLElement>('.gallery');
  frame?.animate([
    { translate: '0 0', easing: 'cubic-bezier(.2,.7,.3,1)' }, { translate: '-2.6% 0', offset: .24, easing: 'cubic-bezier(.4,0,.3,1)' },
    { translate: '.7% 0', offset: .58, easing: 'ease-in-out' }, { translate: '-.2% 0', offset: .8, easing: 'ease-in-out' }, { translate: '0 0' }
  ], { duration: 640 });
  three.forEach((n, i) => n?.querySelector('.whoJump')?.animate(HOP, { duration: 620, delay: 300 + i * 150 }));
}
