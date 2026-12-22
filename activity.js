// Keep the last known calendar available when offline or rate limited.
const activity = (() => {
  const key = 'mahdiyar-contributions-v1';
  const hour = 3600000;
  const day = 24 * hour;
  let calendar = [0,0,0,0,0,0,0,0,0,0,1,0,2,6,4,2,0,39,38,90,81,29,1,1,0,1,3,0,0,0].map((count,i) => ({
    date:new Date(Date.UTC(2026,10,23+i)).toISOString().slice(0,10), count
  }));
  function valid(entries) {
    return Array.isArray(entries) && entries.length === 30 && entries.every((entry,i) =>
      entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) && Number.isSafeInteger(entry.count) && entry.count >= 0 &&
      Number.isFinite(Date.parse(entry.date)) && (!i || Date.parse(entry.date)-Date.parse(entries[i-1].date) === day)
    ) && entries.at(-1).date >= calendar.at(-1).date;
  }
  function render() {
    const fmt = new Intl.DateTimeFormat(t('en-US','fa-IR'), {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
    const chart = document.querySelector('.buildings');
    const total = calendar.reduce((sum,entry) => sum+entry.count,0);
    const peak = Math.max(1, ...calendar.map(entry=>entry.count));
    document.querySelector('.contributions strong').textContent = number(total) + t(' contributions',' مشارکت');
    document.querySelector('.contributions small').textContent = t('GitHub activity · ','فعالیت گیت‌هاب · ') +
      fmt.formatRange(new Date(calendar[0].date), new Date(calendar.at(-1).date));
    chart.replaceChildren(...calendar.map(({date,count},i) => {
      const bar = document.createElement('span');
      bar.title = `${fmt.format(new Date(date))} · ${number(count)}${t(' contributions',' مشارکت')}`;
      bar.style.height = `${15 + Math.round(Math.sqrt(count/peak)*80)}%`;
      bar.style.animationDelay = `${i*.04}s`;
      if (count) bar.className = 'lit';
      return bar;
    }));
  }
  let lastUpdate = 0;
  try {
    const cache = JSON.parse(localStorage.getItem(key));
    if (valid(cache?.entries)) { calendar = cache.entries; lastUpdate = cache.time; }
  } catch {}
  async function refresh() {
    if (document.hidden || Date.now()-lastUpdate < hour) return;
    lastUpdate = Date.now();
    try {
      const response = await fetch('https://github-contributions-api.jogruber.de/v4/MahdiyarIsHere?y=last', {
        signal:AbortSignal.timeout(7000), referrerPolicy:'no-referrer'
      });
      if (!response.ok) return;
      const entries = (await response.json()).contributions.slice(-30);
      if (!valid(entries)) return;
      calendar = entries;
      render();
      localStorage.setItem(key, JSON.stringify({entries,time:lastUpdate}));
    } catch { /* The visible date range identifies the fallback data. */ }
  }
  render();
  refresh();
  setInterval(refresh,hour);
  document.addEventListener('visibilitychange',refresh);
  return {render};
})();
