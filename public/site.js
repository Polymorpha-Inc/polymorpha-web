// El WhatsApp (+504 3171-4553) y el correo están escritos en index.html, para que se vean sin JavaScript.

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

// Menú en teléfono
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#site-nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Cerrar' : 'Menú';
}

menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

// Calculadora de capacidad de PolyMorpha Server
const planButtons = document.querySelectorAll('.segmented button');
const fileSize = document.querySelector('#file-size');
const numberFormat = new Intl.NumberFormat('es-HN', { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat('es-HN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let terabytes = 8;

function updateCalculator() {
  const megabytes = Number(fileSize.value);
  const files = (terabytes * 1e12) / (megabytes * 1e6);
  document.querySelector('#file-size-out').textContent = `${megabytes} MB`;
  document.querySelector('#tb-out').textContent = `${terabytes} TB`;
  document.querySelector('#files-out').textContent = numberFormat.format(Math.round(files / 100) * 100).replace(/,/g, ' ');
  document.querySelector('#years-out').textContent = decimalFormat.format(files / 4000 / 12);
}

planButtons.forEach((button) => {
  button.addEventListener('click', () => {
    planButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    terabytes = Number(button.dataset.tb);
    updateCalculator();
  });
});
fileSize.addEventListener('input', updateCalculator);
updateCalculator();
