import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const domain = (await readFile(join(root, 'CNAME'), 'utf8')).trim();
const origin = `https://${domain}`;
const errors = [];
const checkedPaths = new Set();

function attributes(tag) {
  const pairs = tag.matchAll(/\s([\w:-]+)\s*=\s*(["'])(.*?)\2/gs);
  return Object.fromEntries(Array.from(pairs, ([, name, , value]) => [name.toLowerCase(), value]));
}

async function checkLink(raw, base, context) {
  if (!raw || raw.startsWith('#')) return;
  const url = new URL(raw.replaceAll('&amp;', '&'), base);
  if (url.origin !== origin || checkedPaths.has(url.pathname)) return;
  checkedPaths.add(url.pathname);

  const target = resolve(root, '.' + decodeURIComponent(url.pathname));
  try {
    const info = await stat(target);
    if (info.isDirectory() && !(await stat(join(target, 'index.html'))).isFile()) {
      errors.push(`${context}: falta el index.html de ${url.pathname}`);
    }
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
    errors.push(`${context}: falta el recurso ${url.pathname}`);
  }
}

const sections = await readdir(root, { withFileTypes: true });
const pages = ['/'];
for (const section of sections) {
  if (!section.isDirectory() || section.name.startsWith('.')) continue;
  const files = await readdir(join(root, section.name));
  if (files.includes('index.html')) pages.push(`/${section.name}/`);
}

const canonicalPages = new Set(pages.map(path => origin + path));
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const sitemapPages = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
if (sitemapPages.length !== canonicalPages.size || new Set(sitemapPages).size !== canonicalPages.size ||
    sitemapPages.some(url => !canonicalPages.has(url))) {
  errors.push('El sitemap debe incluir exactamente una vez cada página pública.');
}

const robots = await readFile(join(root, 'robots.txt'), 'utf8');
if (!robots.split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap.xml`)) {
  errors.push('robots.txt debe enlazar al sitemap del dominio público.');
}

const titles = new Set();
for (const page of pages) {
  const url = origin + page;
  const htmlPath = join(root, page.slice(1), 'index.html');
  const html = (await readFile(htmlPath, 'utf8')).replaceAll('\r\n', '\n');
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  if (!title || titles.has(title)) errors.push(`${page}: el título falta o se repite.`);
  titles.add(title);
  if (Array.from(html.matchAll(/<h1\b/gi)).length !== 1) {
    errors.push(`${page}: debe haber un solo encabezado principal.`);
  }

  const metadata = new Map();
  const canonicals = [];
  for (const [tag] of html.matchAll(/<(?:meta|link)\b[^>]*>/gi)) {
    const attrs = attributes(tag);
    if (attrs.rel === 'canonical') canonicals.push(attrs.href);
    if (attrs.content) metadata.set(attrs.name || attrs.property || attrs['http-equiv'], attrs.content);
  }
  if (canonicals.length !== 1 || canonicals[0] !== url || metadata.get('og:url') !== url) {
    errors.push(`${page}: la URL canónica y la URL para compartir deben coincidir con la página.`);
  }
  const cover = metadata.get('og:image');
  if (!metadata.get('description') || !cover || metadata.get('twitter:image') !== cover ||
      metadata.get('og:image:width') !== '1200' || metadata.get('og:image:height') !== '630') {
    errors.push(`${page}: revisá la descripción y los metadatos para compartir.`);
  }
  await checkLink(cover, url, page);

  for (const [tag] of html.matchAll(/<(?:a|img|link|script|source|video)\b[^>]*>/gi)) {
    const attrs = attributes(tag);
    for (const key of ['href', 'src', 'data-src', 'poster']) {
      await checkLink(attrs[key], url, page);
    }
  }

  const policy = metadata.get('Content-Security-Policy') || '';
  let structuredData = false;
  for (const [, tag, source] of html.matchAll(/(<script\b[^>]*>)(.*?)<\/script>/gis)) {
    const attrs = attributes(tag);
    if (attrs.src) continue;
    if (attrs.type === 'application/ld+json') {
      try {
        structuredData = Boolean(JSON.parse(source)['@graph']?.length);
      } catch {
        errors.push(`${page}: el JSON-LD no es válido.`);
      }
      continue;
    }
    const hash = createHash('sha256').update(source).digest('base64');
    if (!policy.includes(`'sha256-${hash}'`)) {
      errors.push(`${page}: hay un script integrado que falta en la política de seguridad.`);
    }
  }
  if (!structuredData) errors.push(`${page}: faltan los datos estructurados.`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Sitio validado: ${pages.length} páginas y ${checkedPaths.size} rutas o recursos.`);
}
