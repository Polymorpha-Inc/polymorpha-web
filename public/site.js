// El WhatsApp (+504 3171-4553) y el correo están escritos en index.html, para que se vean sin JavaScript.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

// Hero: la palabra cambia y el pulpo "toca" el frente correspondiente
const words = ['tus archivos', 'tus ventas', 'tu marca'];
const morph = document.querySelector('#morph');
const chips = [...document.querySelectorAll('.chip')];
let word = 0;
function showWord(k) {
  chips.forEach((chip) => chip.classList.toggle('on', Number(chip.dataset.k) === k));
  if (reduce) { morph.textContent = words[k]; return; }
  morph.classList.add('out');
  setTimeout(() => { morph.textContent = words[k]; morph.classList.remove('out'); }, 350);
}
setInterval(() => { word = (word + 1) % words.length; showWord(word); }, reduce ? 4200 : 2800);

// Tema claro u oscuro (theme.js aplica el guardado al cargar)
const root = document.documentElement;
document.querySelector('#theme-btn').addEventListener('click', () => {
  const current = root.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  const next = current === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('pm-theme', next); } catch {}
});

// Planes de PolyMorpha Server: compra o renta
const plans = {
  compra: [
    ['L39,900', 'pago único', '+ instalación L2,500 · soporte L600/mes'],
    ['L54,900', 'pago único', '+ instalación L3,500 · soporte L900/mes'],
    ['L99,900', 'pago único', '+ instalación L6,000 · soporte L1,500/mes']
  ],
  renta: [
    ['L1,900', 'al mes · contrato de 36 meses', 'Soporte incluido · el equipo es de PolyMorpha'],
    ['L2,900', 'al mes · contrato de 36 meses', 'Soporte incluido · el equipo es de PolyMorpha'],
    ['L4,900', 'al mes · contrato de 36 meses', 'Soporte incluido · el equipo es de PolyMorpha']
  ]
};
const toggle = document.querySelector('#mode');
toggle.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || toggle.dataset.mode === button.dataset.mode) return;
  const mode = button.dataset.mode;
  toggle.dataset.mode = mode;
  toggle.querySelectorAll('button').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
  document.querySelectorAll('.price').forEach((price) => {
    const [amount, unit, extra] = plans[mode][Number(price.dataset.plan)];
    price.classList.add('swap');
    setTimeout(() => {
      price.querySelector('.amt').textContent = amount;
      price.querySelector('.unit').textContent = unit;
      price.querySelector('.extra').textContent = extra;
      price.classList.remove('swap');
    }, reduce ? 0 : 200);
  });
});
