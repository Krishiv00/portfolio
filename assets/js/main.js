window.__pf = true;

const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const desktop = matchMedia('(min-width: 1024px)');

let data = { typed: [], palette: [] };
try { data = JSON.parse($('#site-data').textContent); } catch { }

if (window.hljs) window.hljs.highlightAll();

const toastEl = $('#toast');
let toastTimer = 0;
function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.append(ta);
        ta.select();
        try { document.execCommand('copy'); } catch { }
        ta.remove();
    }
}

const sbMode = $('#sbMode');
const sbPath = $('#sbPath');
const sbFilter = $('#sbFilter');
const sbPct = $('#sbPct');
const statusbar = $('#statusbar');
$('#sbKey').textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘ K' : 'Ctrl K';

const selected = new Set();
const paletteDlg = $('#palette');
const dialogs = new Map($$('dialog.pdialog').map((d) => [d.dataset.id, d]));
let currentDlg = null;

function syncMode() {
    const mode = paletteDlg.open ? 'PALETTE' : currentDlg ? 'README' : selected.size ? 'FILTER' : 'NORMAL';
    sbMode.textContent = mode;
    statusbar.dataset.mode = mode;
    sbFilter.hidden = !selected.size;
    sbFilter.textContent = selected.size ? 'grep ' + [...selected].join(' + ') : '';
}

function walkText(el, fn) {
    for (const node of Array.from(el.childNodes)) {
        if (node.nodeType === 3) {
            const frag = fn(node.textContent);
            if (frag) node.replaceWith(frag);
        } else if (node.nodeType === 1) {
            walkText(node, fn);
        }
    }
}

function splitChars(el) {
    let n = 0;
    walkText(el, (text) => {
        const frag = document.createDocumentFragment();
        for (const c of text) {
            if (/\s/.test(c)) { frag.append(' '); continue; }
            const s = document.createElement('span');
            s.className = 'ch';
            s.setAttribute('aria-hidden', 'true');
            s.style.setProperty('--ci', n++);
            s.textContent = c;
            frag.append(s);
        }
        return frag;
    });
}

function splitWords(el) {
    let n = 0;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walkText(el, (text) => {
        const frag = document.createDocumentFragment();
        for (const part of text.split(/(\s+)/)) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { frag.append(' '); continue; }
            const w = document.createElement('span');
            w.className = 'w';
            w.setAttribute('aria-hidden', 'true');
            const i = document.createElement('span');
            i.className = 'wi';
            i.style.setProperty('--wi', n++);
            i.textContent = part;
            w.append(i);
            frag.append(w);
        }
        return frag;
    });
}

const heroName = $('.hero-name');
if (heroName) { $$('.hn-line', heroName).forEach((l) => l.classList.add('is-line')); splitChars(heroName); heroName.classList.add('is-split'); }
const splitTitles = $$('[data-split]');
splitTitles.forEach((el) => { splitWords(el); el.classList.add('is-split'); });

function settle(el) {
    const d = parseFloat(el.style.getPropertyValue('--d')) || 0;
    setTimeout(() => el.removeAttribute('data-reveal'), (d + 1.1) * 1000);
}

const revealIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        if (e.target.hasAttribute('data-reveal')) settle(e.target);
        revealIO.unobserve(e.target);
    }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

const revealTargets = [...$$('[data-reveal]'), ...splitTitles];
if (reduced) {
    revealTargets.forEach((el) => el.classList.add('in'));
    heroName?.classList.add('in');
} else {
    const heroTargets = revealTargets.filter((el) => el.closest('.hero'));
    revealTargets.filter((el) => !heroTargets.includes(el)).forEach((el) => revealIO.observe(el));
    {
        const go = () => requestAnimationFrame(() => requestAnimationFrame(() => {
            heroName?.classList.add('in');
            heroTargets.forEach((el) => { el.classList.add('in'); if (el.hasAttribute('data-reveal')) settle(el); });
        }));
        const fonts = document.fonts?.ready ?? Promise.resolve();
        Promise.race([fonts, new Promise((r) => setTimeout(r, 900))]).then(go);
    }
}

const counters = $$('[data-count]');
counters.forEach((el) => { if (!reduced && Number(el.dataset.count) > 0) el.textContent = '0'; });
const countIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
        if (!e.isIntersecting) continue;
        countIO.unobserve(e.target);
        const el = e.target;
        const target = Number(el.dataset.count);
        if (reduced || !(target > 0)) { el.textContent = String(target); continue; }
        const t0 = performance.now();
        const dur = 1300;
        const tick = (now) => {
            const k = clamp((now - t0) / dur, 0, 1);
            el.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
            if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }
}, { threshold: 0.8 });
counters.forEach((el) => countIO.observe(el));

let heroVisible = true;
const heroEl = $('.hero');
if (heroEl) new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(heroEl);

(function terminal() {
    const lines = $$('.term .tl');
    const typedEl = $('.typed-cmd');
    const phrases = (data.typed || []).filter(Boolean);
    if (reduced) {
        lines.forEach((l) => l.classList.add('on'));
        if (typedEl && phrases[0]) typedEl.textContent = phrases[0];
        return;
    }
    lines.forEach((l, i) => setTimeout(() => l.classList.add('on'), 900 + i * 320));
    if (!typedEl || !phrases.length) return;
    let pi = 0, ci = 0, dir = 1;
    const step = () => {
        if (!heroVisible) return setTimeout(step, 500);
        const word = phrases[pi];
        if (dir === 1) {
            typedEl.textContent = word.slice(0, ++ci);
            if (ci >= word.length) { dir = -1; return setTimeout(step, 1800); }
            return setTimeout(step, 55 + Math.random() * 55);
        }
        typedEl.textContent = word.slice(0, --ci);
        if (ci <= 0) { dir = 1; pi = (pi + 1) % phrases.length; return setTimeout(step, 400); }
        setTimeout(step, 26);
    };
    setTimeout(step, 900 + lines.length * 320);
})();

if (finePointer && !reduced) {
    const bg = $('.hero-bg');
    if (heroEl && bg) {
        let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, init = false;
        const loop = () => {
            cx += (tx - cx) * 0.12;
            cy += (ty - cy) * 0.12;
            bg.style.setProperty('--mx', cx.toFixed(1) + 'px');
            bg.style.setProperty('--my', cy.toFixed(1) + 'px');
            raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(loop) : 0;
        };
        heroEl.addEventListener('pointermove', (e) => {
            const r = heroEl.getBoundingClientRect();
            tx = e.clientX - r.left;
            ty = e.clientY - r.top;
            if (!init) { cx = tx; cy = ty; init = true; }
            if (!raf) raf = requestAnimationFrame(loop);
        });
    }

    $$('[data-tilt]').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
            el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
        });
        el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });

    $$('[data-magnetic]').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px');
            el.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
        });
        el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); });
    });

    $$('.xpanel-media').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * -18).toFixed(1) + 'px');
            el.style.setProperty('--py2', (((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(1) + 'px');
        });
        el.addEventListener('pointerleave', () => { el.style.setProperty('--px', '0px'); el.style.setProperty('--py2', '0px'); });
    });
}

const navbar = $('#navbar');
const navLinks = $$('.nav-links a');
const sectionIds = ['about', 'featured', 'projects', 'explorations', 'writing', 'contact'];
const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
const parallax = reduced ? [] : $$('[data-parallax]').map((el) => ({ el, k: parseFloat(el.dataset.parallax) || 0, host: el.parentElement }));
const cases = $$('.case');
const ticker = $('[data-ticker]');

let stackable = false;
function measureStack() {
    stackable = !reduced && matchMedia('(min-width: 1024px) and (min-height: 720px)').matches
        && cases.every((c) => c.offsetHeight + 84 + 24 * cases.length + 16 <= innerHeight);
    root.classList.toggle('no-stack', !stackable);
    if (!stackable) cases.forEach((c) => c.style.removeProperty('--depth'));
}

let tkRate = 1, tkTarget = 1, tkRaf = 0, tkAnim = null;
function tkStep() {
    tkAnim ||= ticker?.getAnimations()[0];
    tkRate += (tkTarget - tkRate) * 0.1;
    tkTarget += (1 - tkTarget) * 0.05;
    if (tkAnim) tkAnim.playbackRate = tkRate;
    if (Math.abs(tkRate - 1) > 0.01 || tkTarget > 1.01) tkRaf = requestAnimationFrame(tkStep);
    else { if (tkAnim) tkAnim.playbackRate = 1; tkRaf = 0; }
}

let lastY = scrollY, lastT = performance.now(), ticking = false;
function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        ticking = false;
        const y = scrollY;
        const vh = innerHeight;
        const max = document.documentElement.scrollHeight - vh;

        navbar.classList.toggle('scrolled', y > 10);
        sbPct.textContent = Math.round(max > 0 ? clamp(y / max, 0, 1) * 100 : 0) + '%';

        let cur = sections[0];
        for (const s of sections) if (s.getBoundingClientRect().top <= vh * 0.4) cur = s;
        if (cur) {
            sbPath.textContent = '~/portfolio/' + cur.id;
            const navId = cur.id === 'explorations' ? 'projects' : cur.id;
            navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + navId));
        }

        for (const p of parallax) {
            const r = p.host.getBoundingClientRect();
            if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
            p.el.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * p.k).toFixed(1) + 'px');
        }

        if (stackable) {
            const stuck = (i) => 84 + i * 24;
            const prog = cases.map((c, i) => (i === 0 ? 0 : clamp(1 - (c.getBoundingClientRect().top - stuck(i)) / (vh * 0.7), 0, 1)));
            cases.forEach((c, i) => {
                let depth = 0;
                for (let j = i + 1; j < cases.length; j++) depth += prog[j];
                c.style.setProperty('--depth', Math.min(depth, 1.5).toFixed(3));
            });
        }

        if (ticker && !reduced) {
            const now = performance.now();
            const v = Math.abs(y - lastY) / Math.max(1, now - lastT);
            lastY = y; lastT = now;
            tkTarget = clamp(1 + v * 2.2, 1, 7);
            if (!tkRaf) tkRaf = requestAnimationFrame(tkStep);
        }
    });
}

measureStack();
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measureStack(); onScroll(); });
addEventListener('load', () => { measureStack(); onScroll(); });
document.fonts?.ready.then(() => { measureStack(); onScroll(); });
onScroll();

const hamburger = $('#hamburger');
const mobileMenu = $('#mobileMenu');
function setMenu(open) {
    mobileMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
}
hamburger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
$$('.mobile-link').forEach((a) => a.addEventListener('click', () => setMenu(false)));

const projects = $$('.xrow').map((row) => ({
    id: row.dataset.id,
    tags: (row.dataset.tags || '').split(' ').filter(Boolean),
    row,
    li: row.parentElement,
    panel: document.getElementById('panel-' + row.dataset.id),
    ok: true,
}));
const byId = (id) => projects.find((p) => p.id === id);
const chips = $$('.tagdock .tag--chip');
const clearBtn = $('.tagdock [data-clear]');
const emptyEl = $('#xempty');
const statusEl = $('#tagStatus');

let active = null;
function setActive(id) {
    if (active === id) return;
    active = id;
    for (const p of projects) {
        const on = p.id === id;
        p.row.classList.toggle('is-active', on);
        p.row.setAttribute('aria-current', on ? 'true' : 'false');
        p.panel.classList.toggle('is-active', on);
    }
}

const matches = (p) => [...selected].every((t) => p.tags.includes(t));

function applyFilter(animate = true) {
    const list = () => projects.map((p) => (desktop.matches ? p.li : p.panel));
    const first = animate && !reduced ? new Map(list().filter((e) => !e.hidden).map((e) => [e, e.getBoundingClientRect()])) : null;

    let visible = 0;
    for (const p of projects) {
        p.ok = matches(p);
        p.li.hidden = !p.ok;
        p.panel.hidden = !p.ok;
        if (p.ok) visible++;
    }

    if (first) {
        for (const el of list()) {
            if (el.hidden) continue;
            const was = first.get(el);
            if (was) {
                const dy = was.top - el.getBoundingClientRect().top;
                if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
            } else {
                el.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
            }
        }
    }

    const cur = active && byId(active);
    if (!cur || !cur.ok) {
        active = null;
        const firstOk = projects.find((p) => p.ok);
        if (firstOk) setActive(firstOk.id);
    }

    for (const c of chips) {
        const id = c.dataset.tag;
        const n = projects.filter((p) => p.tags.includes(id) && matches(p)).length;
        const b = $('b', c);
        if (b) b.textContent = n;
        c.disabled = n === 0 && !selected.has(id);
    }
    $$('[data-tag]').forEach((b) => b.setAttribute('aria-pressed', String(selected.has(b.dataset.tag))));
    if (clearBtn) clearBtn.hidden = !selected.size;
    if (emptyEl) emptyEl.hidden = visible > 0;
    if (statusEl) statusEl.textContent = selected.size ? `${visible} of ${projects.length} projects` : `${projects.length} projects`;
    syncMode();
}

function toggleTag(id) {
    selected.has(id) ? selected.delete(id) : selected.add(id);
    applyFilter();
}
function clearFilter() {
    selected.clear();
    applyFilter();
}
function scrollToProjects() {
    ($('.tagdock') || $('#projects'))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

for (const p of projects) {
    p.row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setActive(p.id); });
    p.row.addEventListener('focus', () => setActive(p.id));
    p.row.addEventListener('click', () => {
        if (active === p.id) openDialog(p.id);
        else setActive(p.id);
    });
    p.row.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        const rows = projects.filter((x) => x.ok).map((x) => x.row);
        const next = rows[rows.indexOf(p.row) + (e.key === 'ArrowDown' ? 1 : -1)];
        if (next) { e.preventDefault(); next.focus(); }
    });
}

if (projects.length) {
    active = null;
    setActive(projects[0].id);
    applyFilter(false);
}

function visibleIds() {
    const ids = projects.filter((p) => p.ok).map((p) => p.id);
    return ids.length ? ids : projects.map((p) => p.id);
}

let opener = null;
function openDialog(id, { keepFocus = false } = {}) {
    const d = dialogs.get(id);
    if (!d) return;
    const prev = currentDlg;
    if (prev === d) return;
    if (!keepFocus && !prev) opener = document.activeElement;
    currentDlg = d;
    if (prev) prev.close();
    d.showModal();
    root.classList.add('is-locked');

    const scroller = $('.pdialog-scroll', d);
    scroller.scrollTop = 0;
    $('.pdialog-stage', d).style.setProperty('--p', '0');

    const ids = visibleIds();
    const idx = ids.indexOf(id);
    $('.pdialog-count', d).textContent = idx >= 0 ? `${idx + 1} / ${ids.length}` : '';
    history.replaceState(null, '', '#p-' + id);
    syncMode();
}

function stepDialog(dir) {
    if (!currentDlg) return;
    const ids = visibleIds();
    const i = ids.indexOf(currentDlg.dataset.id);
    const next = ids[(i + dir + ids.length) % ids.length];
    if (next) openDialog(next, { keepFocus: true });
}

for (const [id, d] of dialogs) {
    const scroller = $('.pdialog-scroll', d);
    const stage = $('.pdialog-stage', d);
    const spacer = $('.pdialog-spacer', d);
    let raf = 0;
    scroller.addEventListener('scroll', () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            stage.style.setProperty('--p', clamp(scroller.scrollTop / Math.max(1, spacer.offsetHeight), 0, 1).toFixed(3));
        });
    }, { passive: true });

    let downOnBackdrop = false;
    d.addEventListener('pointerdown', (e) => { downOnBackdrop = e.target === d; });
    d.addEventListener('click', (e) => { if (e.target === d && downOnBackdrop) d.close(); });

    d.addEventListener('close', () => {
        if (currentDlg !== d) return;
        currentDlg = null;
        root.classList.remove('is-locked');
        if (location.hash.startsWith('#p-')) history.replaceState(null, '', location.pathname + location.search);
        opener?.focus?.({ preventScroll: true });
        syncMode();
    });
}

const palInput = $('#paletteInput');
const palList = $('#paletteList');
let palItems = [];
let palSel = 0;

function palRender() {
    const q = palInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    palItems = (data.palette || []).filter((it) => {
        const hay = (it.label + ' ' + (it.hint || '')).toLowerCase();
        return q.every((t) => hay.includes(t));
    });
    palSel = clamp(palSel, 0, Math.max(0, palItems.length - 1));
    palList.textContent = '';
    if (!palItems.length) {
        const li = document.createElement('li');
        li.className = 'pal-empty';
        li.textContent = 'nothing matches';
        palList.append(li);
        return;
    }
    palItems.forEach((it, i) => {
        const li = document.createElement('li');
        li.className = 'pal-item';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === palSel));
        const a = document.createElement('span');
        a.textContent = it.label;
        const b = document.createElement('span');
        b.className = 'pal-hint';
        b.textContent = it.hint || '';
        li.append(a, b);
        li.addEventListener('pointermove', () => { if (palSel !== i) { palSel = i; palMark(); } });
        li.addEventListener('click', () => palRun(it));
        palList.append(li);
    });
}

function palMark() {
    Array.from(palList.children).forEach((li, i) => {
        li.setAttribute('aria-selected', String(i === palSel));
        if (i === palSel) li.scrollIntoView({ block: 'nearest' });
    });
}

function openPalette() {
    if (paletteDlg.open) return;
    palInput.value = '';
    palSel = 0;
    palRender();
    paletteDlg.showModal();
    palInput.focus();
    syncMode();
}

function goTo(sel) {
    $(sel)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

function palRun(it) {
    paletteDlg.close();
    if (it.kind === 'go') { currentDlg?.close(); goTo(it.href); }
    else if (it.kind === 'open') openDialog(it.id);
    else if (it.kind === 'tag') { currentDlg?.close(); if (!selected.has(it.id)) toggleTag(it.id); scrollToProjects(); }
    else if (it.kind === 'link') window.open(it.href, '_blank', 'noopener');
    else if (it.kind === 'copy') { copyText(it.value); toast('email copied'); }
}

palInput.addEventListener('input', () => { palSel = 0; palRender(); });
palInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palItems.length - 1, palSel + 1); palMark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); palMark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (palItems[palSel]) palRun(palItems[palSel]); }
});
{
    let down = false;
    paletteDlg.addEventListener('pointerdown', (e) => { down = e.target === paletteDlg; });
    paletteDlg.addEventListener('click', (e) => { if (e.target === paletteDlg && down) paletteDlg.close(); });
    paletteDlg.addEventListener('close', syncMode);
}

const isTyping = (t) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        paletteDlg.open ? paletteDlg.close() : openPalette();
        return;
    }
    if (isTyping(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === '/' && !paletteDlg.open) { e.preventDefault(); openPalette(); }
    else if (currentDlg && !paletteDlg.open && e.key === 'ArrowRight') stepDialog(1);
    else if (currentDlg && !paletteDlg.open && e.key === 'ArrowLeft') stepDialog(-1);
    else if (e.key === 'Escape') setMenu(false);
});

document.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;

    const tag = t.closest('[data-tag]');
    if (tag && !tag.disabled) {
        const dlg = tag.closest('dialog');
        toggleTag(tag.dataset.tag);
        if (dlg) { dlg.close(); scrollToProjects(); }
        return;
    }
    if (t.closest('[data-clear]')) { clearFilter(); return; }

    const open = t.closest('[data-open]');
    if (open) { e.preventDefault(); openDialog(open.dataset.open); return; }

    if (t.closest('[data-close]')) { t.closest('dialog')?.close(); return; }
    if (t.closest('[data-prev]')) { stepDialog(-1); return; }
    if (t.closest('[data-next]')) { stepDialog(1); return; }

    if (t.closest('[data-palette]') || t.closest('a[href="#palette"]')) { e.preventDefault(); openPalette(); return; }

    const copy = t.closest('[data-copy]');
    if (copy) {
        copyText(copy.dataset.copy);
        copy.classList.add('is-copied');
        $('span', copy).textContent = 'copied';
        toast('email copied');
        setTimeout(() => { copy.classList.remove('is-copied'); $('span', copy).textContent = 'copy'; }, 1800);
    }
});

function fromHash() {
    const m = location.hash.match(/^#p-(.+)$/);
    if (m && dialogs.has(m[1])) openDialog(m[1]);
    else if (location.hash === '#palette') { history.replaceState(null, '', location.pathname + location.search); openPalette(); }
}
addEventListener('hashchange', fromHash);
fromHash();
