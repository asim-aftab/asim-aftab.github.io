/* Opening another page: the moment a link is tapped, that page's colour spreads from the finger and a ball hops along
   five blocks until the page is there. The page itself still opens the normal way, so links work even without this file. */
{
  const PAGES = {
    talent: ['AI Talent Insights', '#ffb11f', ['project.css', 'talent.css', 'talent-glass.css', 'feedback.js', 'talent.js']],
    zone: ['SAP Work Zone', '#2cbccb', ['project.css', 'zone.css', 'zone-glass.css', 'zone.js']],
    start: ['Start at IBM', '#30c088', ['project.css', 'start.css', 'start-glass.css', 'kit.js', 'start.js']],
    campaign: ['Campaign catalyst', '#ff8552', ['project.css', 'campaign.css', 'campaign-glass.css', 'kit.js', 'campaign.js']],
    phq: ['Building PHQ', '#918ff7', ['project.css', 'phq.css', 'phq-glass.css', 'kit.js', 'phq.js']]
  }, HOME = ['all projects', '#5a94ff', []];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, STEP = 56, HOP = 460;
  const page = a => { const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/(\/|\.html)$/.test(u.pathname) || u.pathname === location.pathname) return null; const m = u.pathname.match(/\/(talent|zone|start|campaign|phq)\/[^/]*$/); return m ? PAGES[m[1]] : HOME; };
  let cover = null, slow = 0;

  function close() { clearTimeout(slow); if (cover) cover.remove(); cover = null; }

  function open(a, [name, colour], x, y) {
    close();
    cover = document.createElement('div'); cover.id = 'opening'; cover.style.setProperty('--to', colour);
    cover.innerHTML = '<i class="spread"></i><div class="mid"><div class="hops" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b><span><i></i></span></div><p role="status"></p><button type="button" hidden>Stay on this page</button></div>';
    document.body.append(cover);
    const say = cover.querySelector('p'), stay = cover.querySelector('button'), spread = cover.querySelector('.spread'), blocks = cover.querySelectorAll('b'), ball = cover.querySelector('span');
    say.textContent = `Opening ${name}`; stay.onclick = () => { window.stop(); close(); a.focus({preventScroll: true}); };
    if (!still) {
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
      Object.assign(spread.style, {left: x - far + 'px', top: y - far + 'px', width: far * 2 + 'px', height: far * 2 + 'px', borderRadius: '50%'});
      spread.animate([{transform: 'scale(.04)'}, {transform: 'scale(1)'}], {duration: 420, easing: 'cubic-bezier(.23,1,.32,1)'});
      cover.querySelector('.mid').animate([{opacity: 0}, {opacity: 1}], {duration: 160, delay: 90, fill: 'backwards'});
      /* there and back along the blocks; each one dips as the ball lands on it */
      ball.animate([{transform: 'none'}, {transform: `translateX(${STEP * 4}px)`}], {duration: HOP * 4, iterations: Infinity, direction: 'alternate'});
      ball.firstChild.animate([{transform: 'none', easing: 'cubic-bezier(.2,.6,.4,1)'}, {transform: 'translateY(-40px)', easing: 'cubic-bezier(.6,0,.8,.4)'}, {transform: 'none'}], {duration: HOP, iterations: Infinity});
      blocks.forEach((b, i) => { const f = [{transform: 'none', offset: 0}], hit = t => f.push({transform: 'none', offset: t}, {transform: 'translateY(9px)', offset: t + .025}, {transform: 'none', offset: t + .085}); [...new Set([i, 8 - i])].filter(t => t < 8).forEach(t => hit(t / 8)); f.push({transform: 'none', offset: 1}); b.animate(f, {duration: HOP * 8, iterations: Infinity}); });
    }
    slow = setTimeout(() => { say.textContent = `Still opening ${name}. The connection seems slow.`; stay.hidden = false; }, 8000);
  }

  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const to = page(a); if (!to) return;
    const r = a.getBoundingClientRect(), key = !e.clientX && !e.clientY; open(a, to, key ? r.left + r.width / 2 : e.clientX, key ? r.top + r.height / 2 : e.clientY);
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && cover) { window.stop(); close(); } });
  addEventListener('pageshow', e => { if (e.persisted) close(); }); /* coming back with the back button */

  /* fetch a page quietly once its button is in sight, so it's nearly ready by the time it's tapped */
  if ('IntersectionObserver' in window && !(navigator.connection && navigator.connection.saveData)) {
    const got = new Set(), get = u => { if (got.has(u)) return; got.add(u); const l = document.createElement('link'); if (l.relList && l.relList.supports && l.relList.supports('prefetch')) { l.rel = 'prefetch'; l.href = u; document.head.append(l); } else fetch(u, {priority: 'low'}).catch(() => {}); };
    const eye = new IntersectionObserver(list => list.forEach(v => { if (!v.isIntersecting) return; eye.unobserve(v.target); const to = page(v.target); get(v.target.href); to[2].forEach(f => get(new URL(f, v.target.href).href)); }), {rootMargin: '300px'});
    addEventListener('load', () => document.querySelectorAll('a[href]').forEach(a => { const to = page(a); if (to && to !== HOME) eye.observe(a); }));
  }
}
