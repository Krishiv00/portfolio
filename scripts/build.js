/*
 * node scripts/build.js            build into dist/
 * node scripts/build.js dev        live preview
 * node scripts/build.js --strict   fail on warnings (CI)
 */

import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(SELF), '..');
const NOT_DEPLOYED = new Set(['.git', 'registry.js', 'scripts', 'dist', 'dist.tmp', 'node_modules', 'index.html', 'README.md', 'package.json', 'package-lock.json']);
const JUNK = /(^|[\\/])(\.DS_Store|Thumbs\.db|__pycache__)([\\/]|$)/;

const ACCENTS = ['green', 'amber', 'purple', 'blue', 'red', 'dim'];
const STATUS = { wip: 'WIP', paused: 'paused', done: 'shipped' };
const MEDIA_TYPES = ['site', 'image', 'code'];
const RESERVED_IDS = ['about', 'featured', 'projects', 'explorations', 'writing', 'contact', 'main', 'palette'];
const SLUG = /^[a-z0-9][a-z0-9-]*$/;

class BuildError extends Error { }

class Safe {
    constructor(s) { this.s = String(s); }
    toString() { return this.s; }
}
const raw = (s) => new Safe(s);
const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => {
    if (v instanceof Safe) return v.s;
    if (v === null || v === undefined || v === false) return '';
    return String(v).replace(/[&<>"']/g, (c) => ENT[c]);
};
const toArray = (v) => (Array.isArray(v) ? v : v ? [...v] : []);

const TOKEN = /\{\{\{([\s\S]*?)\}\}\}|\{\{([\s\S]*?)\}\}|\{%([\s\S]*?)%\}/g;
const EACH = /^(.+?)\s+as\s+([A-Za-z_$][\w$]*)(?:\s*,\s*([A-Za-z_$][\w$]*))?$/s;

function compile(source, name) {
    source = source.replace(/^[ \t]*(\{%[^%\n]*%\})[ \t]*\r?\n/gm, '$1');
    const lineAt = (i) => source.slice(0, i).split('\n').length;
    const fail = (msg, idx) => { throw new BuildError(`${name} line ${lineAt(idx)}: ${msg}`); };
    const check = (js, idx, statement = false) => {
        try { new Function(statement ? js : `return (${js});`); }
        catch (e) { fail(`bad expression "${js.trim()}": ${e.message}`, idx); }
    };

    let code = '';
    let last = 0;
    let m;
    const stack = [];
    TOKEN.lastIndex = 0;

    while ((m = TOKEN.exec(source))) {
        const chunk = source.slice(last, m.index);
        if (chunk) code += `__o+=${JSON.stringify(chunk)};`;
        last = TOKEN.lastIndex;
        code += `__st.l=${lineAt(m.index)};`;

        if (m[1] !== undefined) {
            check(m[1], m.index);
            code += `__o+=__raw(${m[1]});`;
        } else if (m[2] !== undefined) {
            check(m[2], m.index);
            code += `__o+=__esc(${m[2]});`;
        } else {
            const tag = m[3].trim();
            const kw = tag.split(/\s+/, 1)[0];
            const rest = tag.slice(kw.length).trim();
            if (kw === 'each') {
                const em = EACH.exec(rest);
                if (!em) fail(`bad tag {% ${tag} %} - use {% each list as item %}`, m.index);
                check(em[1], m.index);
                const L = `__L${stack.length}`;
                code += `{const ${L}=__arr(${em[1]});for(let __i=0;__i<${L}.length;__i++){const ${em[2]}=${L}[__i];`;
                if (em[3]) code += `const ${em[3]}=__i;`;
                code += `const loop={index:__i,number:__i+1,first:__i===0,last:__i===${L}.length-1,length:${L}.length};`;
                stack.push({ close: '}}', at: m.index });
            } else if (kw === 'if') {
                check(rest, m.index);
                code += `if(${rest}){`;
                stack.push({ close: '}', at: m.index, isIf: true });
            } else if (kw === 'else') {
                const top = stack[stack.length - 1];
                if (!top || !top.isIf) fail('{% else %} without a matching {% if %}', m.index);
                if (rest.startsWith('if ')) {
                    check(rest.slice(3), m.index);
                    code += `}else if(${rest.slice(3)}){`;
                } else {
                    code += '}else{';
                }
            } else if (kw === 'end') {
                const top = stack.pop();
                if (!top) fail('{% end %} without anything to close', m.index);
                code += top.close;
            } else if (kw === 'let') {
                check(`const ${rest};`, m.index, true);
                code += `const ${rest};`;
            } else {
                fail(`unknown tag {% ${tag} %}`, m.index);
            }
        }
    }
    const tail = source.slice(last);
    if (tail) code += `__o+=${JSON.stringify(tail)};`;
    if (stack.length) fail('block opened here is never closed with {% end %}', stack[stack.length - 1].at);

    const fn = new Function('__s', '__esc', '__raw', '__arr', '__st', `let __o='';with(__s){${code}}return __o;`);
    return (scope) => {
        const st = { l: 0 };
        try {
            return fn(scope, esc, raw, toArray, st);
        } catch (e) {
            throw new BuildError(`${name} line ${st.l}: ${e.message}`);
        }
    };
}

function md(text) {
    let out = '';
    String(text ?? '').split(/`([^`]+)`/).forEach((part, i) => {
        if (i % 2) { out += `<code>${esc(part)}</code>`; return; }
        let s = esc(part);
        s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/(^|[^\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/g, '$1<em>$2</em>');
        s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]*|mailto:[^)\s]+)\)/g, (_, label, url) =>
            url.startsWith('http') ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>` : `<a href="${url}">${label}</a>`);
        out += s;
    });
    return raw(out);
}

const json = (value, indent) => raw(JSON.stringify(value, null, indent).replace(/</g, () => String.fromCharCode(92) + 'u003c'));
const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

function need(obj, key, where) {
    const v = obj?.[key];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) throw new BuildError(`${where}: missing "${key}"`);
    return v;
}

function oneOf(value, options, where, what, fallback) {
    if (value === undefined) return fallback;
    if (!options.includes(value)) throw new BuildError(`${where}: ${what} must be one of ${options.join(', ')} (got "${value}")`);
    return value;
}

class Report {
    warnings = [];
    notes = [];
}

function normalise(R, rep) {
    const { site, profile, tags: vocab, icons } = R;

    const asset = (src, where) => {
        if (!/^(https?:)?\/\//.test(src) && !existsSync(join(ROOT, src.replace(/^\//, '')))) rep.warnings.push(`${where}: file not found: ${src}`);
    };
    const image = (img, where, alt = '', w = 800, h = 450) => {
        if (!img) return null;
        asset(need(img, 'src', where), where);
        return { src: img.src, alt: img.alt ?? alt, width: img.width ?? w, height: img.height ?? h };
    };
    const code = (c, where) => {
        if (!c) return null;
        const lines = need(c, 'text', where).replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
        const n = c.previewLines ?? 10;
        return { lang: c.lang ?? 'plaintext', caption: c.caption ?? '', source: lines.join('\n'), preview: lines.slice(0, n).join('\n') };
    };
    const links = (items, where) => list(items).map((l, i) => {
        const url = need(l, 'url', `${where} link #${i + 1}`);
        return { label: l.label ?? 'Link', url, icon: l.icon ?? (/github\.com/.test(url) ? icons.github : icons.arrow), external: /^https?:/.test(url) };
    });
    const plainTag = (label) => ({ id: String(label).toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: String(label), accent: 'dim' });

    const seen = new Set(RESERVED_IDS);
    const claim = (id, where) => {
        if (!SLUG.test(id)) throw new BuildError(`${where}: id "${id}" must be lowercase letters, digits and dashes`);
        if (seen.has(id)) throw new BuildError(`${where}: duplicate or reserved id "${id}"`);
        seen.add(id);
    };

    for (const [key, t] of Object.entries(vocab)) oneOf(t.accent, ACCENTS, `registry.js tags.${key}`, 'accent');

    const writing = list(R.writing).map((a, i) => {
        const where = `writing #${i + 1}`;
        const url = need(a, 'url', where);
        let coverUrl = null;
        try { coverUrl = a.cover === false ? null : a.cover ?? R.cover(url); }
        catch { throw new BuildError(`${where}: url "${url}" is not a valid absolute URL`); }
        return {
            title: need(a, 'title', where), summary: a.summary ?? '', url, host: new URL(url).hostname.replace(/^www\./, ''),
            category: a.category ?? 'Article', accent: oneOf(a.accent, ACCENTS, where, 'accent', 'green'), featured: !!a.featured, cover: coverUrl,
        };
    });

    const featured = list(R.featured).map((f, i) => {
        let where = `featured #${i + 1}`;
        const id = need(f, 'id', where);
        claim(id, where);
        where = `featured "${id}"`;
        const accent = oneOf(f.accent, ACCENTS, where, 'accent', 'green');
        let media = { type: 'none' };
        if (f.media) {
            const m = f.media;
            const type = oneOf(m.type, MEDIA_TYPES, `${where} media`, 'type');
            if (type === 'site') media = { type, title: m.title ?? '', covers: list(m.covers).filter(Boolean) };
            if (type === 'image') media = { type, title: m.title ?? '', ...image(m, `${where} media`, f.title, 900, 600) };
            if (type === 'code') media = { type, title: m.title ?? '', ...code(m, `${where} media`) };
        }
        return {
            id, number: String(i + 1).padStart(2, '0'), title: need(f, 'title', where), subtitle: f.subtitle ?? '', accent, flip: !!f.flip,
            description: list(f.description).map(String),
            stats: list(f.stats).map((s) => ({ value: s.value, label: s.label ?? '', numeric: typeof s.value === 'number' })),
            tags: list(f.tags).map(plainTag), links: links(f.links, where), media,
        };
    });

    const projects = [];
    list(R.projects).forEach((p, i) => {
        let where = `projects #${i + 1}`;
        const id = need(p, 'id', where);
        claim(id, where);
        where = `projects "${id}"`;
        if (p.hidden) { rep.notes.push(`projects: "${id}" is hidden`); return; }
        const description = list(p.description).map(String);
        const summary = p.summary ?? description[0] ?? '';
        if (!summary) rep.warnings.push(`${where}: no summary or description`);
        const lnks = links(p.links, where);
        const tags = list(p.tags).map((k) => {
            if (!vocab[k]) { rep.warnings.push(`${where}: unknown tag "${k}" - tags must be defined in registry.js (${Object.keys(vocab).join(', ')})`); return { ...plainTag(k) }; }
            return { id: k, label: vocab[k].label ?? k, accent: vocab[k].accent ?? 'dim' };
        });
        projects.push({
            id, number: String(projects.length + 1).padStart(2, '0'), title: need(p, 'title', where), summary, description,
            accent: oneOf(p.accent, ACCENTS, where, 'accent', 'green'),
            status: oneOf(p.status, Object.keys(STATUS), where, 'status', ''), statusLabel: p.status ? STATUS[p.status] : '',
            badge: p.badge ?? '', image: image(p.image, `${where} image`, p.title), code: code(p.code, `${where} code`),
            tags, tagIds: tags.map((t) => t.id), links: lnks, primary: lnks[0] ?? null,
        });
    });

    const counts = new Map();
    for (const p of projects) for (const t of p.tags) counts.set(t.id, { ...t, count: (counts.get(t.id)?.count ?? 0) + 1 });
    const filterTags = [...counts.values()].filter((t) => t.count < projects.length).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    for (const t of filterTags) if (t.count < 2) rep.notes.push(`tag "${t.id}" is only used by one project - a filter chip for it won't narrow anything`);

    const github = list(profile.links).find((l) => /github\.com/.test(l.url))?.url ?? '#';
    const explorations = list(R.explorations).map((e, i) => ({
        index: String(i + 1).padStart(2, '0'), name: need(e, 'name', `explorations #${i + 1}`), description: e.description ?? '',
        tags: list(e.tags).map(String), url: e.url ?? github,
    }));

    const name = need(profile, 'name', 'profile');
    need(name, 'first', 'profile.name');
    need(name, 'last', 'profile.name');
    const profileOut = {
        ...profile,
        name: { ...name, initials: name.initials ?? (name.first[0] + name.last[0]).toUpperCase() },
        photo: image(profile.photo, 'profile photo', `${name.first} ${name.last}`, 320, 320),
        tagline: list(profile.tagline), skills: list(profile.skills),
        buttons: list(profile.buttons).map((b) => ({ ...b, style: oneOf(b.style, ['primary', 'ghost'], 'profile buttons', 'style', 'ghost') })),
        links: links(profile.links, 'profile'),
    };

    const sections = {};
    for (const k of ['featured', 'projects', 'explorations', 'writing', 'contact']) sections[k] = { label: '', title: '', intro: '', ...(site.sections?.[k] ?? {}) };
    const nav = list(site.nav).map((n) => (typeof n === 'string' ? { label: n, href: `#${n}` } : { label: n.label ?? n.href, href: need(n, 'href', 'site nav') }));

    const fullName = `${name.first} ${name.last}`;
    const ogImage = /^https?:/.test(site.og?.image ?? '') ? site.og.image : site.url + (site.og?.image ?? '').replace(/^\//, '');
    const jsonld = json({
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Person', '@id': `${site.url}#person`, name: fullName, url: site.url, image: ogImage,
                jobTitle: site.person?.jobTitle ?? '', description: site.person?.description ?? '', knowsAbout: site.person?.knowsAbout ?? [],
                sameAs: profileOut.links.map((l) => l.url), email: profile.email ?? '',
            },
            { '@type': 'WebSite', '@id': `${site.url}#website`, url: site.url, name: site.siteName, description: site.websiteDescription ?? '', author: { '@id': `${site.url}#person` } },
            {
                '@type': 'ItemList', name: `Projects by ${fullName}`,
                itemListElement: [
                    ...featured.map((f) => ({ name: f.title, url: f.links[0]?.url ?? `${site.url}#${f.id}`, description: f.subtitle || f.description[0] || '' })),
                    ...projects.map((p) => ({ name: p.title, url: p.primary?.url ?? `${site.url}#projects`, description: p.summary })),
                ].map((it, i) => ({ '@type': 'ListItem', position: i + 1, ...it })),
            },
        ],
    }, 2);

    const palette = [
        ...nav.map((n) => ({ kind: 'go', label: n.label, hint: 'section', href: n.href })),
        ...projects.map((p) => ({ kind: 'open', label: p.title, hint: 'project', id: p.id })),
        ...filterTags.map((t) => ({ kind: 'tag', label: t.label, hint: `filter · ${t.count}`, id: t.id })),
        ...profileOut.links.map((l) => ({ kind: 'link', label: l.label, hint: 'link', href: l.url })),
        ...(profile.email ? [{ kind: 'copy', label: 'Copy email address', hint: profile.email, value: profile.email }] : []),
    ];

    return {
        site: { ...site, ogImageUrl: ogImage }, profile: profileOut, featured, projects, filterTags, explorations, writing, nav, sections,
        footer: list(site.footer), icons, jsonld, siteData: json({ typed: profile.terminal?.phrases ?? [], palette }),
    };
}

async function loadRegistry(rep) {
    let R;
    try {
        R = await import(pathToFileURL(join(ROOT, 'registry.js')).href);
    } catch (e) {
        throw new BuildError(`registry.js: ${e.name === 'SyntaxError' ? (e.stack || e.message).split('\n').slice(0, 2).join(' ') : e.message}`);
    }
    for (const k of ['icons', 'cover', 'site', 'profile', 'tags', 'featured', 'projects', 'explorations', 'writing']) {
        if (R[k] === undefined) throw new BuildError(`registry.js must export "${k}"`);
    }
    return normalise(R, rep);
}

function walk(dir, out = []) {
    if (!existsSync(dir)) return out;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (JUNK.test(p)) continue;
        if (e.isDirectory()) walk(p, out);
        else out.push(p);
    }
    return out.sort();
}

const hashFiles = (files) => files.reduce((h, f) => h.update(readFileSync(f)), createHash('md5')).digest('hex').slice(0, 8);

async function build({ out }) {
    const rep = new Report();
    const ctx = await loadRegistry(rep);
    const jsHash = hashFiles(walk(join(ROOT, 'assets/js')));
    const scope = {
        ...ctx, md, json, raw, esc, jsHash,
        v: (path) => (existsSync(join(ROOT, path)) ? hashFiles([join(ROOT, path)]) : '0'),
    };

    const templatePath = join(ROOT, 'index.html');
    if (!existsSync(templatePath)) throw new BuildError('index.html (the page template) is missing');
    const page = compile(readFileSync(templatePath, 'utf8'), 'index.html')(scope);

    const ids = [...page.matchAll(/(?<![\w-])id="([^"]+)"/g)].map((m) => m[1]);
    for (const dup of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) rep.warnings.push(`duplicate element id "${dup}" in the page`);
    for (const m of page.matchAll(/href="#([\w-]+)"/g)) if (!ids.includes(m[1])) rep.warnings.push(`link to #${m[1]} has no matching element`);

    const tmp = `${out}.tmp`;
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    for (const entry of readdirSync(ROOT, { withFileTypes: true })) {
        const n = entry.name;
        if (NOT_DEPLOYED.has(n) || JUNK.test(n)) continue;
        cpSync(join(ROOT, n), join(tmp, n), { recursive: true, filter: (src) => !JUNK.test(src) });
    }

    writeFileSync(join(tmp, 'index.html'), page);
    writeFileSync(join(tmp, '.nojekyll'), '');

    const sitemap = join(tmp, 'sitemap.xml');
    if (existsSync(sitemap)) {
        const today = new Date().toISOString().slice(0, 10);
        writeFileSync(sitemap, readFileSync(sitemap, 'utf8').replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`));
    }
    rmSync(out, { recursive: true, force: true });
    renameSync(tmp, out);
    return { rep, out };
}

function report({ rep, out }) {
    const ci = process.env.GITHUB_ACTIONS === 'true';
    for (const w of rep.warnings) console.log(ci ? `::warning::${w}` : `  warning: ${w}`);
    for (const n of rep.notes) console.log(`  note: ${n}`);
    console.log(`built ${relative(ROOT, out) || '.'}/${rep.warnings.length ? ` (${rep.warnings.length} warning${rep.warnings.length > 1 ? 's' : ''})` : ''}`);
}

const TYPES = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
    '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml',
};

const RELOAD = `<script>(function(){var v=null;
function show(e){var b=document.getElementById('__dev_err');
if(!e){if(b)b.remove();return;}
if(!b){b=document.createElement('pre');b.id='__dev_err';
b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;margin:0;padding:14px 18px;background:#2a0f12;color:#ffb3b3;border-top:2px solid #e54d4d;font:12px/1.5 monospace;white-space:pre-wrap;max-height:40vh;overflow:auto';
document.body.appendChild(b);}
b.textContent='build failed - fix it and save, this reloads itself\\n\\n'+e;}
function tick(){fetch('/__dev',{cache:'no-store'}).then(function(r){return r.json();}).then(function(s){
if(v===null){v=s.v;}else if(s.v!==v){location.reload();return;}
show(s.error);}).catch(function(){}).then(function(){setTimeout(tick,500);});}
tick();})();</script>`;

function signature() {
    let sig = '';
    for (const f of [...walk(join(ROOT, 'assets')), ...walk(join(ROOT, 'scripts'))]) {
        try { const s = statSync(f); sig += `${f}:${s.mtimeMs}:${s.size};`; } catch { }
    }
    for (const n of ['index.html', 'registry.js']) {
        try { const s = statSync(join(ROOT, n)); sig += `${n}:${s.mtimeMs}:${s.size};`; } catch { }
    }
    return sig;
}

async function serve({ out, port, open }) {
    const state = { v: 0, error: null };
    const rebuild = () => new Promise((done) => {
        const child = spawn(process.execPath, [SELF, 'build', '--out', out], { cwd: ROOT });
        let stdout = '', stderr = '';
        child.stdout.on('data', (d) => { stdout += d; });
        child.stderr.on('data', (d) => { stderr += d; });
        child.on('close', (code) => {
            if (stdout.trim()) console.log(stdout.trimEnd());
            state.error = code === 0 ? null : stderr.trim() || `build exited with code ${code}`;
            if (state.error) console.log(`  ${state.error}`);
            done();
        });
    });
    await rebuild();

    let basePath = '';
    try { basePath = (await import(pathToFileURL(join(ROOT, 'registry.js')).href)).site.basePath ?? ''; } catch { }
    basePath = basePath.replace(/\/$/, '');

    const server = createServer((req, res) => {
        const send = (code, type, body) => {
            res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
            res.end(req.method === 'HEAD' ? undefined : body);
        };
        let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        if (path === '/__dev') return send(200, 'application/json', JSON.stringify(state));
        if (basePath && path === '/') { res.writeHead(302, { Location: `${basePath}/` }); return res.end(); }
        if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) path = path.slice(basePath.length) || '/';
        const base = resolve(out);
        let file = resolve(join(base, normalize(path)));
        if (file !== base && !file.startsWith(base + sep)) return send(403, 'text/plain', 'forbidden');
        if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
        if (!existsSync(file)) return send(404, 'text/plain', 'not found');
        let body = readFileSync(file);
        if (extname(file) === '.html') {
            const text = body.toString('utf8');
            body = text.includes('</body>') ? text.replace('</body>', `${RELOAD}</body>`) : text + RELOAD;
        }
        send(200, TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', body);
    });

    await new Promise((ok, fail) => {
        const attempt = (p) => {
            server.once('error', (e) => (e.code === 'EADDRINUSE' && p < port + 10 ? attempt(p + 1) : fail(e)));
            server.listen(p, '127.0.0.1', () => { port = p; ok(); });
        };
        attempt(port);
    });
    const address = `http://127.0.0.1:${port}${basePath}/`;
    console.log(`preview: ${address}   (ctrl+c to stop)`);

    let last = signature();
    setInterval(async () => {
        if (signature() === last) return;
        await new Promise((r) => setTimeout(r, 150));
        last = signature();
        await rebuild();
        state.v += 1;
    }, 400);

    if (open) {
        const [cmd, ...args] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', address] : process.platform === 'darwin' ? ['open', address] : ['xdg-open', address];
        execFile(cmd, args, () => { });
    }
    await new Promise(() => { });
}

async function main() {
    const args = process.argv.slice(2);
    const opts = { out: join(ROOT, 'dist'), port: 8000, strict: false, open: true };
    let cmd = 'build';
    for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--out') opts.out = resolve(args[++i]);
        else if (a === '--port') opts.port = Number(args[++i]);
        else if (a === '--strict') opts.strict = true;
        else if (a === '--no-open') opts.open = false;
        else if (!a.startsWith('--')) cmd = a;
    }
    if (cmd === 'dev' || cmd === 'serve') return serve(opts);
    try {
        const result = await build(opts);
        report(result);
        if (opts.strict && result.rep.warnings.length) {
            console.error('strict mode: failing because of warnings');
            return 1;
        }
        return 0;
    } catch (e) {
        if (e instanceof BuildError) { console.error(`error: ${e.message}`); return 1; }
        throw e;
    }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    main().then((code) => { process.exitCode = code ?? 0; });
}
