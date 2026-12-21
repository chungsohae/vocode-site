def bar(r='내 업체'):
    return f'<div class="bar"><div class="dots"><i></i><i></i><i></i></div><span class="n">N</span>스마트플레이스<span class="r">{r}</span></div>'

def side(on):
    items = ['홈', '업체정보', '예약', '리뷰', '쿠폰', '소식', '통계', '마케팅']
    return '<div class="side">' + ''.join(f'<div class="{"on" if i==on else ""}">{i}</div>' for i in items) + '</div>'

def scr(on, main, cap):
    return f'<div class="scr">{bar()}<div class="body">{side(on)}<div class="main">{main}</div></div></div><p class="cap">{cap}</p>'

CAP = '스마트플레이스 화면 구조를 다시 그린 그림 (2026년 12월 기준, 메뉴 이름과 위치는 바뀔 수 있어요)'
MCAP = '네이버 지도 검색 결과 구조를 다시 그린 그림 (예시 가게, 2026년 12월 기준)'

def phone(q, places, tabs='<b>전체</b><span>음식점</span><span>카페</span><span>저장</span>'):
    return f'<div class="phone"><div class="sb"><span>9:41</span><span>5G</span></div><div class="q">{q}<span>✕</span></div><div class="tabs">{tabs}</div>{places}</div>'

def place(nm, cat, meta, imgs=('', '', ''), extra='', cls=''):
    im = ''.join(f'<i class="ph {c}"></i>' for c in imgs)
    return f'<div class="pl {cls}"><div class="nm">{nm}<small>{cat}</small>{extra}</div><div class="mt">{meta}</div><div class="im">{im}</div></div>'


def assemble(pages, title, foot, out):
    n=len(pages)
    o=['<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"/><title>'+title+' | VMcode</title><link rel="stylesheet" href="book.css"/></head><body>']
    for i,(cls,body) in enumerate(pages,1):
        run='' if cls in ('cover','end','part') else f'<div class="running"><span>{title}</span><span>VMcode</span></div>'
        fol='' if cls=='cover' else f'<div class="folio"><span>{foot}</span><span>{i} / {n}</span></div>'
        o.append(f'<section class="page {cls}">{run}{body}{fol}</section>')
    o.append('</body></html>')
    open(out,'w').write('\n'.join(o)); print(out,n,'pages')
