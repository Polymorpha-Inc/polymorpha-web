# PolyMorpha — página pública

La página de [polymorpha.tech](https://polymorpha.tech), publicada en Vercel.
El portal de clientes y el módulo de vigilancia viven en otro repositorio, que es privado.

## Cómo está armada

- `public/`: la página (`index.html`, `tokens.css`, `site.css`, `site.js`) y en `assets/` sus logos y fuentes, cada fuente con su licencia OFL.
- `scripts/build-sitio.mjs`: arma el sitio en `dist-sitio/`, junto con `robots.txt` y `sitemap.xml`. Si la página enlaza un archivo que no existe, o apunta a `/api/` o `/clientes`, el armado falla y Vercel no publica nada.
- `vercel.json`: le indica a Vercel cómo armar el sitio y qué cabeceras de seguridad enviar.

## Probar antes de subir

Usa Node 24 (el mismo que usa Vercel):

```bash
npm test
```

```bash
npm run build
```

## Publicar

Vercel publica solo:

- Cada push a `main` sale a producción en polymorpha.tech.
- Cualquier otra rama genera una vista previa con su propia dirección.

Para el dominio, en Vercel ve a **Settings → Domains** y agrega `polymorpha.tech` y `www.polymorpha.tech`. Luego copia en tu proveedor del dominio los registros que te muestre Vercel. **No toques los registros MX ni TXT**: de ellos depende el correo @polymorpha.tech.

## Contacto en la página

La página no tiene formulario. El contacto es por WhatsApp y por correo, con enlaces directos en el HTML.
