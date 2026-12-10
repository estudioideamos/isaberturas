const fs = require('node:fs/promises');
const path = require('node:path');
const origin = 'https://isaberturas.com.ar';
const routes = ['', 'quienes-somos', 'carpinterias', 'carpinteria-en-aluminio', 'carpinteria-en-pvc',
  'pergolas-y-parasoles', 'interiorismo', 'fachadas-y-barandas', 'cerramientos-plegables', 'contacto'];
const output = path.resolve(process.argv[2] || '.snapshot');
const queued = new Map();
const publicAsset = /^\/wp-(?:content|includes)\/.+\.(?:css|js|avif|webp|jpe?g|png|gif|svg|ico|woff2?|ttf|eot|otf|mp4|webm|pdf)$/i;
const errors = [];

async function download(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!result.ok) throw Error('HTTP ' + result.status);
      return result;
    } catch (error) {
      if (attempt === 3 || /^HTTP 4/.test(error.message)) throw error;
    }
  }
}

function localAsset(raw, context, prefix) {
  let url;
  try { url = new URL(raw.replaceAll('&#038;', '&').replaceAll('&amp;', '&'), context); }
  catch { return raw; }
  if (url.origin !== origin || !publicAsset.test(url.pathname)) return raw;
  const relative = url.pathname.slice(1);
  if (!queued.has(relative)) queued.set(relative, url.href);
  return prefix === null ? raw : prefix + relative;
}

function editForm(html) {
  return html.replace(/<form\b[^>]*\bid=['"]gform_\d+['"][^>]*>[\s\S]*?<\/form>/gi, original => {
    return original.replace(/<form\b[^>]*>/i, '<form id="gform_1" class="isa-contact" action="#" method="dialog">')
      .replace(/<div\b[^>]*class=['"][^'"]*gform_validation_container[^'"]*['"][\s\S]*?<\/div>\s*<\/div>/gi, '')
      .replace(/<input\b[^>]*type=['"]hidden['"][^>]*>/gi, '')
      .replace(/\s+onclick=(?:'[^']*'|"[^"]*")/gi, '')
      .replace(/(<input\b[^>]*type=['"]submit['"][^>]*\bvalue=)(['"])[^'"]*\2/gi, '$1$2Enviar por WhatsApp$2')
      .replace(/aria-required=(['"])true\1/gi, 'aria-required="true" required');
  });
}

function editPage(html, route) {
  const prefix = route ? '../' : './';
  return editForm(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, script => (
      /gform|gravityforms|googletagmanager|speculationrules|wpApiSettings/i.test(script) ? '' : script
    ))
    .replace(/<iframe\b[^>]*(?:googletagmanager|gform_ajax_frame)[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<link\b[^>]*(?:xmlrpc\.php|wp-json|\/feed\/)[^>]*>/gi, '')
    .replace(/\b(?:https?:)?\/\/isaberturas\.com\.ar(\/wp-(?:content|includes)\/[^\s"'<>),]+)|(?<![\w/])\/wp-(?:content|includes)\/[^\s"'<>),]+/gi,
      raw => localAsset(raw, origin, prefix))
    .replace(/https?:\\\/\\\/isaberturas\.com\.ar(?:\\\/[^"\s]+)+/gi, raw => {
      const plain = raw.replaceAll('\\/', '/');
      return localAsset(plain, origin, prefix).replaceAll('/', '\\/');
    })
    .replace(/\bhref=(['"])(?:(?:https?:)?\/\/isaberturas\.com\.ar)?\/(?!\/)([^'"]*)\1/gi, (tag, quote, target) => {
      const [slug] = target.split(/[?#]/);
      const segment = slug.replace(/\/$/, '');
      if (!routes.includes(segment)) return tag;
      const suffix = target.slice(slug.length);
      return 'href=' + quote + prefix + (segment ? segment + '/' : '') + suffix + quote;
    })
    .replace(/https?:\/\/isaberturas\.com\.ar\/wp-(?:admin\/admin-ajax\.php|json\/joinchat\/v1\/track-click)/gi, '')
    .replace(/<\/body>/i, '<script defer src="' + prefix + 'static-contact.js"></script></body>');
}

async function save(relative, value) {
  const destination = path.join(output, relative);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, value);
}

async function savePage(route) {
  const url = origin + (route ? '/' + route + '/' : '/');
  const result = await download(url);
  const html = await result.text();
  if (!/<title>[^<]*ISAberturas/i.test(html)) throw Error('Página inesperada: ' + url);
  await save(route ? route + '/index.html' : 'index.html', editPage(html, route));
}

async function saveAsset([relative, url]) {
  try {
    const response = await download(url);
    if (/text\/html/i.test(response.headers.get('content-type') || '')) throw Error('respuesta HTML inesperada');
    const content = Buffer.from(await response.arrayBuffer());
    if (!relative.endsWith('.css')) {
      await save(relative, content);
      return;
    }
    const css = content.toString('utf8').replace(/url\(\s*(['"]?)([^\s)]+?)\1\s*\)/gi, (value, quote, resource) => {
      const localized = localAsset(resource, url, '');
      return localized === resource ? value : 'url("' + path.posix.relative(path.posix.dirname(relative), localized) + '")';
    });
    await save(relative, css);
  } catch (error) {
    errors.push({ relative, message: error.message });
  }
}

async function main() {
  for (const route of routes) {
    try { await savePage(route); }
    catch (error) {
      if (route !== 'carpinterias') throw error;
      console.log('El sitio original usa «Carpinterías» como menú. Se conservarán sus páginas hijas.');
    }
  }
  let processed = 0;
  while (processed < queued.size) {
    const batch = Array.from(queued.entries()).slice(processed, processed + 10);
    await Promise.all(batch.map(saveAsset));
    processed += batch.length;
  }
  console.log(JSON.stringify({ assets: processed, errors }, null, 2));
  if (errors.length) process.exitCode = 1;
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
