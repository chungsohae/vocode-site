// 주소 뒤 #이름 으로 도구를 열어요. 한 번 연 도구는 그대로 두어서 적은 내용이 남아요
{
  const app = document.getElementById('app'), list = document.getElementById('list'), made = {}, title = document.title;
  let now = null, kept = 0;
  const show = () => {
    const id = location.hash.slice(1);
    if (id === 'main' && now !== null) return;
    const tool = tools.find(t => t.id === id), key = tool ? id : '';
    if (now === '') kept = scrollY;
    if (tool && !made[id]) {
      const page = made[id] = document.createElement('div');
      page.innerHTML = `<a class="back" href="#all"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 10h15M11 4l6 6-6 6"/></svg>도구 전체</a><h1 class="lg" tabindex="-1">${tool.name}</h1><p class="lead">${tool.desc}</p>${tool.html}`;
      app.append(page);
      tool.run(page);
    }
    list.hidden = !!tool;
    for (const k in made) made[k].hidden = k !== key;
    document.title = tool ? `${tool.name}, VMcode` : title;
    if (now !== null || tool) scrollTo({ top: tool ? 0 : kept, behavior: 'instant' });
    now = key;
  };
  addEventListener('hashchange', show);
  addEventListener('unhandledrejection', e => { if (e.reason && e.reason.message) toast(e.reason.message); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) copy(b.dataset.copy); });
  // 금액 칸은 치는 동안 쉼표를 찍어요
  document.addEventListener('input', e => {
    if (!e.target.closest('.unit')) return;
    const d = e.target.value.replace(/[^\d]/g, '').slice(0, 12); e.target.value = d ? Number(d).toLocaleString('ko-KR') : '';
  }, true);
  show();
}
