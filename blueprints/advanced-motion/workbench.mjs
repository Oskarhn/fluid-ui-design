import { cursorBuild, imageSources, liquid, momentum, scrollGenie } from './canvas-studies.mjs';

const $ = id => document.getElementById(id);
const stage = $('stage'), visual = $('visual'), poster = $('poster'), canvas = $('canvas'), scroller = $('scroller');
const controls = $('controls'), status = $('status');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const tabs = [...document.querySelectorAll('nav [data-study]')];
let active, lifetime;

function picture(src) {
  const image = new Image();
  image.src = src;
  image.alt = '';
  return image;
}

function pathReveal(ui) {
  let open = false;
  visual.className = 'reveal';
  visual.hidden = false;
  poster.hidden = true;
  const first = picture(imageSources[0]), second = picture(imageSources[1]);
  second.className = 'second';
  visual.append(first, second);
  visual.dataset.open = 'false';
  function toggle() {
    open = !open;
    visual.dataset.open = String(open);
    button.textContent = open ? 'Close reveal' : 'Open reveal';
    ui.setStatus(open ? 'Arches image' : 'Water image');
  }
  const button = ui.button('Open reveal', toggle);
  ui.listen(stage, 'click', toggle);
  ui.setStatus('Water image');
}

function cylinder(ui) {
  const deck = [
    [imageSources[0], 'Water'], [imageSources[1], 'Arches'], [imageSources[2], 'Window light'],
    [imageSources[0], 'Water texture'], [imageSources[1], 'Arch rhythm'], [imageSources[2], 'Light study']
  ];
  const step = 360 / deck.length;
  let turns = 0;
  visual.className = 'cylinder';
  visual.hidden = false;
  poster.hidden = true;
  const camera = document.createElement('div'), rotor = document.createElement('div');
  camera.className = 'cylinder-camera';
  rotor.className = 'rotor';
  const cards = deck.map(([src], index) => {
    const card = document.createElement('div');
    card.className = 'cylinder-card';
    card.style.setProperty('--position', index * step + 'deg');
    card.append(picture(src));
    rotor.append(card);
    return card;
  });
  camera.append(rotor);
  visual.append(camera);
  const size = new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    const cardWidth = Math.min(width * .33, 300);
    visual.style.setProperty('--card-width', cardWidth + 'px');
    visual.style.setProperty('--radius', cardWidth * .96 + 'px');
  });
  size.observe(stage);
  ui.signal.addEventListener('abort', () => size.disconnect(), { once: true });

  function change(delta) {
    turns += delta;
    const index = ((turns % deck.length) + deck.length) % deck.length;
    rotor.style.setProperty('--rotation', -turns * step + 'deg');
    cards.forEach((card, i) => card.classList.toggle('is-current', i === index));
    ui.setStatus(deck[index][1] + ' · ' + (index + 1) + ' of ' + deck.length);
  }
  const previous = ui.button('Previous image', () => change(-1));
  const next = ui.button('Next image', () => change(1));
  for (const button of [previous, next]) ui.listen(button, 'keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    change(event.key === 'ArrowLeft' ? -1 : 1);
  });
  change(0);
}

const studies = new Map([
  ['liquid', ['Liquid reveal', 'Move across the water to stir the reveal. The button shows either full image.', liquid]],
  ['momentum', ['Object momentum', 'Click an object or use its button. Each object gets its own impulse and settles back.', momentum]],
  ['genie', ['Genie scroll', 'Scroll inside the stage to pinch the cards. Use the slider to reach any card.', scrollGenie]],
  ['mask', ['Click-path reveal', 'Click the image or use the button to grow the line into the whole second image.', pathReveal]],
  ['cylinder', ['Cylinder carousel', 'Use the controls or arrow keys on a control to rotate the images around the cylinder.', cylinder]],
  ['build', ['Cursor build', 'Scroll or scrub the preview. The cursors place the picture, heading and action in sequence.', cursorBuild]]
]);

function mount(id, updateUrl = false) {
  if (!studies.has(id)) id = 'liquid';
  if (id === active) return;
  lifetime?.abort();
  lifetime = new AbortController();
  const { signal } = lifetime;
  active = id;
  const [title, description, start] = studies.get(id);
  $('study-title').textContent = title;
  $('instruction').textContent = description;
  stage.dataset.study = id;
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.study === id));
  controls.replaceChildren();
  visual.className = '';
  visual.removeAttribute('data-open');
  visual.replaceChildren();
  visual.hidden = canvas.hidden = scroller.hidden = true;
  poster.hidden = false;
  status.textContent = '';
  if (updateUrl) history.replaceState(null, '', '#' + id);

  const ui = {
    stage, canvas, poster, signal, preference,
    reduced: () => preference.matches,
    listen: (element, type, action, options) => element.addEventListener(type, action, { ...options, signal }),
    setStatus: message => { if (status.textContent !== message) status.textContent = message; },
    button(label, action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      this.listen(button, 'click', action);
      controls.append(button);
      return button;
    },
    scrub(label, update) {
      scroller.hidden = false;
      scroller.scrollTop = 0;
      let last = 0;
      const wrap = document.createElement('label');
      wrap.textContent = label;
      const range = document.createElement('input');
      range.type = 'range';
      range.min = '0';
      range.max = '100';
      range.value = '0';
      wrap.append(range);
      controls.append(wrap);
      const extent = () => Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      function select(value) {
        if (value === last) return;
        const delta = value - last;
        last = value;
        update(value, delta);
      }
      this.listen(scroller, 'scroll', () => {
        const position = Math.min(1, Math.max(0, scroller.scrollTop / extent()));
        range.value = String(Math.round(position * 100));
        select(position);
      }, { passive: true });
      this.listen(range, 'input', () => {
        const value = Number(range.value) / 100;
        scroller.scrollTop = value * extent();
        select(value);
      });
      update(0, 0);
    }
  };
  start(ui);
}

for (const tab of tabs) tab.addEventListener('click', () => mount(tab.dataset.study, true));
window.addEventListener('hashchange', () => mount(location.hash.slice(1)));
mount(location.hash.slice(1));
