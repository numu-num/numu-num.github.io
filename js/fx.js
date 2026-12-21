// visual effects: scrambling headings, diary build-in.
// Everything here is optional decoration: if a library fails to load, the page still works.
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- theme colours from the CSS, as 0..1 RGB ----------
const cssColor = name => {
  const probe = document.createElement('i');
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
  probe.remove();
  return m.slice(0, 3).map(v => v / 255);
};

// (the hero's old shader background was replaced by the page-wide 3D space in js/space.js)

// ---------- boards: every section is its own panel floating in the 3D space ----------
{
  const boards = [...document.querySelectorAll('.hero .wrap, section.wrap')];
  boards.forEach(b => {
    b.classList.add('board');
    const tag = document.createElement('span');
    tag.className = 'board-tag'; tag.setAttribute('aria-hidden', 'true');
    tag.textContent = (b.closest('section')?.id || 'home').replace('three-d', '3d');
    b.prepend(tag);
  });
  // boards tilt back into the space above and below the middle of the screen, and face you flat when centred
  if (!reduce) {
    let queued = false;
    const tilt = () => {
      queued = false;
      const vh = innerHeight;
      boards.forEach(b => {
        const r = b.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        const k = Math.max(-1, Math.min(1, ((r.top + Math.min(r.height, vh) / 2) - vh / 2) / vh));
        const deg = Math.abs(k) < .06 ? 0 : k * 9;
        b.style.transform = deg ? `perspective(1400px) rotateX(${(-deg).toFixed(2)}deg) scale(${(1 - Math.abs(k) * .03).toFixed(3)})` : '';
      });
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(tilt); } }, { passive: true });
    addEventListener('resize', tilt); tilt();
  }
}

// ---------- GSAP: scrambling headings and the diary building itself ----------
if (window.gsap && !reduce) {
  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
  const chars = '01'; // decode from binary only

  // section titles decode from random characters when they scroll into view, and again on hover
  document.querySelectorAll('section h2').forEach(h => {
    const text = h.textContent;
    const run = () => gsap.to(h, { duration: .9, scrambleText: { text, chars, speed: .5, revealDelay: .15 } });
    ScrollTrigger.create({ trigger: h, start: 'top 85%', once: true, onEnter: run });
    h.addEventListener('pointerenter', run);
  });
  // the headline keyword decodes on load
  const kw = document.querySelector('.hero h1 span');
  if (kw) gsap.from(kw, { duration: 1.4, delay: .3, scrambleText: { text: kw.textContent, chars, speed: .4 } });

  // diary: the head pointer appears, then each node is "allocated" and its arrow draws in, one by one
  const list = document.querySelector('.list');
  const ptr = list.querySelector('.ptr');
  const links = [...list.querySelectorAll('.link')];
  const nodes = [...list.querySelectorAll('.entry')];
  nodes.forEach(n => { n.style.animation = 'none'; });
  links.forEach(l => {
    const line = l.querySelector('line');
    gsap.set(line, { strokeDasharray: 30, strokeDashoffset: 30 });
    gsap.set(l.querySelector('path'), { opacity: 0 });
  });
  gsap.set(ptr, { opacity: 0, x: -12 });
  gsap.set(nodes, { opacity: 0, y: -10, scale: .98 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 75%', once: true } });
  tl.to(ptr, { opacity: 1, x: 0, duration: .35, ease: 'power2.out' });
  links.forEach((l, i) => {
    tl.to(l.querySelector('line'), { strokeDashoffset: 0, duration: .3, ease: 'none' })
      .to(l.querySelector('path'), { opacity: 1, duration: .1 })
      .to(nodes[i], { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'expo.out' })
      .call(() => { nodes[i].style.animation = ''; nodes[i].classList.add('alloc'); }, null, '<');
  });
}
}
