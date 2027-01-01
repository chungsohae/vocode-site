// 인스타 반응 계산. 평균 0.48%: Socialinsider 2026 인스타 벤치마크, (좋아요+댓글) ÷ 팔로워
const AVG = .48;
add({
  id: 'check', icon: 'magnifying-glass', name: '인스타 반응 계산', desc: '팔로워 1,000명 중 몇 명이 반응하는지',
  html: `<div class="cols"><div class="box">${money('ckF', '팔로워', 1200, '명')}${money('ckL', '게시물 하나에 좋아요', 24, '개', '최근 게시물 10개쯤 보고 평균으로 입력해 주세요')}${money('ckC', '게시물 하나에 댓글', 1, '개')}</div>
    <div class="box"><p class="lb">팔로워 1,000명 중에 반응하는 사람</p><span class="big" data-big></span><p class="say" data-say></p><div class="crowd" aria-hidden="true">${'<i></i>'.repeat(1000)}</div><div data-facts></div>
    <p class="hint">평균은 <a href="https://www.socialinsider.io/social-media-benchmarks/instagram" target="_blank" rel="noopener">Socialinsider 2026</a> 전 세계 브랜드 계정 기준</p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), dots = [...root.querySelectorAll('.crowd i')];
    const order = dots.map((_, i) => i).sort((a, b) => Math.sin(a * 12.9 + 7) * 43758 % 1 - Math.sin(b * 12.9 + 7) * 43758 % 1);
    const draw = () => {
      const f = val(q('#ckF')), l = val(q('#ckL')), c = val(q('#ckC')), rate = f ? (l + c) / f * 100 : 0, per = rate * 10, on = Math.min(1000, Math.round(per));
      dots.forEach(d => d.className = ''); order.slice(0, on).forEach(i => dots[i].className = 'on');
      q('[data-big]').textContent = !f ? '0명' : per > 0 && per < 1 ? '1명 아래' : `약 ${num(Math.min(per, 1000))}명`;
      q('[data-say]').textContent = !f ? '팔로워 수를 입력해 주세요' : rate < AVG / 2 ? '평균보다 조용한 편이에요' : rate < AVG * 2 ? '브랜드 계정 평균과 비슷해요' : '반응이 좋은 계정이에요';
      q('[data-facts]').innerHTML = f ? facts([['내 반응률', `${rate.toFixed(2)}%`], ['브랜드 계정 평균', `${AVG}%`]]) : '';
    };
    root.addEventListener('input', draw); draw();
  },
});
