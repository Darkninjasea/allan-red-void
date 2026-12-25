/**
 * Gives every page its own HTML file with its own title, description and share data, so search engines and
 * chat previews see the right page. Also writes 404.html, robots.txt and, once VITE_SITE_URL is set, sitemap.xml.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { loadEnv } from 'vite'
import { projects } from '../src/data/projects.ts'
import { routes, site } from '../src/data/site.ts'

const dist = new URL('../dist/', import.meta.url).pathname
const url = (loadEnv('production', new URL('..', import.meta.url).pathname).VITE_SITE_URL ?? '').replace(/\/$/, '')
const origin = url && new URL(url).origin
const shell = await readFile(join(dist, 'index.html'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const pages = [
  ...routes.map(({ path, title, description }) => ({ path, title, description })),
  ...projects.map((p) => ({ path: `/work/${p.slug}`, title: `${p.name} | ${site.person.name}`, description: p.summary })),
]
const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: site.person.fullName, jobTitle: site.person.identity,
  address: { '@type': 'PostalAddress', addressLocality: 'Antipolo City', addressCountry: 'PH' }, email: `mailto:${site.email}`,
  ...(url && { url }), ...(site.socials.length && { sameAs: site.socials.map((s) => s.url) }),
}

function render({ path, title, description, noindex }) {
  const head = [
    noindex ? '<meta name="robots" content="noindex" />' : '',
    url && !noindex ? `<link rel="canonical" href="${url}${path === '/' ? '/' : path}" /><meta property="og:url" content="${url}${path}" />` : '',
    path === '/' ? `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>` : '',
  ].join('')
  return shell
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:image" content=")([^"]*)/, `$1${origin}$2`)
    .replace(/\s*<meta name="claude:search"[^>]*>/, '')
    .replace('</head>', `${head}</head>`)
}

// On hosts that prefer a folder to a file of the same name, /work must still open.
await mkdir(join(dist, 'work'), { recursive: true }); await writeFile(join(dist, 'work', 'index.html'), render(pages.find((p) => p.path === '/work')))
for (const page of pages) {
  const file = join(dist, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, render(page))
}
await writeFile(join(dist, '404.html'), render({ path: '/404', title: `Page not found | ${site.person.name}`, description: 'This page does not exist.', noindex: true }))
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${url ? `Sitemap: ${url}/sitemap.xml\n` : ''}`)
if (url) await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${url}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`)
await writeFile(join(dist, '.nojekyll'), '')
console.log(`Wrote ${pages.length} pages, 404.html and robots.txt${url ? ', sitemap.xml' : '. Set VITE_SITE_URL to add sitemap.xml and canonical links'}.`)
