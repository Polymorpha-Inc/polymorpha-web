// Aplica el tema guardado antes de pintar la página, para que no parpadee.
// Va en un archivo aparte porque la CSP no permite scripts en línea.
try {
  const saved = localStorage.getItem('pm-theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch {}
