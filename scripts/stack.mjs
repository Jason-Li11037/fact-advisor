// Writes the built page and its server settings into one Compose file that Portainer can deploy on its own.
// Run with `npm run stack`, which builds first.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url), out = new URL('../release/', import.meta.url);
const read = name => readFileSync(new URL(name, dist));
const asset = end => `assets/${readdirSync(new URL('assets/', dist)).find(f => f.endsWith(end))}`;

const script = asset('.js'), style = asset('.css');
const page = read('index.html').toString().replace(`./${script}`, './app.js').replace(`./${style}`, './app.css');
// Keep the basic Latin letters only, and put that font inside the style sheet.
const css = read(style).toString().replace(/@font-face\{[^}]*\}/g, face => (!/-next-latin-wght-normal/.test(face) ? '' :
  face.replace(/url\(([^)]+)\)/g, (_, file) => `url(data:font/woff2;base64,${read(`assets/${file.split('/').pop()}`).toString('base64')})`)));
if (css.split('@font-face').length !== 2 || !page.includes('./app.js') || !page.includes('./app.css')) throw new Error('The build output has changed; update scripts/stack.mjs.');

const caddy = `{
	auto_https off
	admin off
	persist_config off
}

:8080 {
	root * /srv
	encode gzip
	header X-Content-Type-Options nosniff
	header Referrer-Policy no-referrer
	header Cache-Control no-cache
	file_server
}
`;
const files = {
  caddyfile: ['/etc/caddy/Caddyfile', caddy], page: ['/srv/index.html', page],
  script: ['/srv/app.js', read(script).toString()], style: ['/srv/app.css', css],
};
const quote = text => JSON.stringify(text.replaceAll('$', '$$$$')); // Compose reads a single $ as a variable.

mkdirSync(out, { recursive: true });
const yaml = `# Fact Advisor, complete in one file. Upload it as a new Portainer stack named fact-advisor.
# It has its own network and no volumes, secrets or database, and does not touch any other stack.
services:
  fact-advisor:
    image: caddy:2.11-alpine
    restart: unless-stopped
    ports:
      - "\${FACT_ADVISOR_PORT:-24600}:8080"
    mem_limit: 128m
    cap_drop: [ALL]
    cap_add: [NET_BIND_SERVICE]
    configs:
${Object.entries(files).map(([name, [target]]) => `      - source: ${name}\n        target: ${target}\n`).join('')}    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/"]
      interval: 30s
      timeout: 5s
      start_period: 5s
configs:
${Object.entries(files).map(([name, [, text]]) => `  ${name}:\n    content: ${quote(text)}\n`).join('')}`;
writeFileSync(new URL('fact-advisor-stack.yml', out), yaml);
console.log(`release/fact-advisor-stack.yml, ${Math.round(yaml.length / 1024)} KB`);
