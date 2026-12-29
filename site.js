{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Robotics projects. img is the main picture; extra is an optional photo shown in the detail view.
  const robots = [
    { name: 'Mars rover', where: 'Robotics for Space Exploration, September 2023 to April 2024', img: 'img/rover.svg', alt: 'Illustration of a six-wheeled rover with a camera mast and a robotic arm',
      extra: { img: 'img/rsx-team.webp', alt: 'The Robotics for Space Exploration team in red team shirts' },
      body: ['Robotics for Space Exploration is the U of T team that designs Mars rovers and competes with them internationally.',
             'I worked on the electrical team. I handled power distribution, designed and manufactured printed circuit boards, soldered, and tested the electrical system.'] },
    { name: 'EcoSorter', where: 'Praxis III, January to April 2024', img: 'img/ecosorter.webp', alt: 'CAD model of the EcoSorter: a sorting chute with air hoses beside an open container',
      body: ['EcoSorter is a pneumatic system that separates plastic from other waste, designed for Dhaka, Bangladesh. I built it with a team of six.',
             'We tuned the software, mechanical and electrical parts for durability. In prototype testing it told plastics from non-plastics with over 70% accuracy.'] },
    { name: 'A treetop feeder for a gibbon', where: 'Praxis II with the Toronto Zoo, January to April 2023', img: 'img/feeder.webp', alt: 'Labelled drawing of the magnetic feeder on a tree, with its twelve-sided food container',
      body: ['Hoot is a white-handed gibbon at the Toronto Zoo, and his keepers wanted him to forage high in the trees, as he would in the wild.',
             'Our answer was a twelve-sided food box with magnets on eleven faces. A keeper throws it at a metal board on the trunk and it sticks. The twelfth face is a door for Hoot. When he is done, a board pushes the empty box off the magnets and it drops to the ground.',
             'I modelled it in CAD, built the final prototype and presented it to the zoo’s Animal Husbandry Team.'] }
  ];

  const fill = (el, r) => {
    const i = new Image(); i.src = r.img; i.alt = r.alt;
    el.replaceChildren(i);
  };
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

  const box = $('detail');
  let from = null;
  // The picture you click grows into the detail view, and shrinks back on close.
  const morph = (a, b, change) => {
    if (calm || !document.startViewTransition) return change();
    a.style.viewTransitionName = 'shot';
    const t = document.startViewTransition(() => { a.style.viewTransitionName = ''; change(); b.style.viewTransitionName = 'shot'; });
    t.finished.finally(() => { b.style.viewTransitionName = ''; });
  };
  const shut = () => { if (box.open) morph($('d-pic'), from.querySelector('.pic'), () => box.close()); };

  for (const r of robots) {
    const c = make('button', 'card', ''); c.type = 'button';
    const p = make('div', 'pic', ''); fill(p, r);
    c.append(p, make('h3', '', r.name), make('p', 'where', r.where));
    c.addEventListener('click', () => {
      from = c;
      morph(p, $('d-pic'), () => {
        fill($('d-pic'), r);
        $('d-title').textContent = r.name; $('d-where').textContent = r.where;
        $('d-body').replaceChildren(...r.body.map(t => make('p', '', t)));
        if (r.extra) { const i = new Image(); i.src = r.extra.img; i.alt = r.extra.alt; $('d-body').append(i); }
        box.showModal();
      });
    });
    $('cards').append(c);
  }
  $('close').addEventListener('click', shut);
  box.addEventListener('cancel', e => { e.preventDefault(); shut(); });

  // One tick per minute: scrolling takes the hour down to ten.
  const ticks = Array.from({ length: 60 }, () => document.createElement('i'));
  $('ticks').append(...ticks);
  const show = n => { $('min').textContent = n; ticks.forEach((t, i) => t.classList.toggle('off', i >= n)); };
  show(10);
  if (!calm) {
    document.documentElement.classList.add('live');
    const sec = document.querySelector('.hour');
    let last = 10, queued = false;
    const step = () => {
      queued = false;
      const bar = document.querySelector('header').offsetHeight, run = sec.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, (bar - sec.getBoundingClientRect().top) / run / .8 - .08));
      const n = Math.round(60 - 50 * p);
      if (n !== last) show(last = n);
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(step); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); step();
  }

  // Mark the section in view in the menu.
  const links = [...document.querySelectorAll('nav a')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.hash === '#' + e.target.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => spy.observe(document.querySelector(l.hash)));
}
