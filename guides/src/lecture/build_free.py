#!/usr/bin/env python3
# 무료 10강 PDF 원고 -> HTML
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'place10.html')
TITLE = '네이버 플레이스 무료 10강'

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

pages = []
def page(body, cls=''):
    pages.append((cls, body))

# 표지
page('''<div class="inner">
<p class="kicker">VMcode 무료 강의 PDF</p>
<h1>대행사 부르기 전에<br/><em>이 10개</em>만<br/>먼저 하세요</h1>
<p class="sub">네이버 플레이스, 대행사가 매달 돈 받고 하는 일을 화면 순서 그대로 풀었어요<br/>AI 하나 켜두면 사장님 혼자 하루 30분이면 끝나요</p>
<div class="art"><div style="display:flex;gap:6mm;align-items:flex-end">
''' + phone('망원동 칼국수', place('망원 손칼국수', '칼국수', '방문자리뷰 1,284  블로그리뷰 210', ('', 'd', '')) + place('OO칼국수', '칼국수', '방문자리뷰 12', ('g', 'g', 'g'))) + '''
<div style="font-size:11pt;color:#C9CDD4;line-height:1.6">같은 동네, 같은 메뉴인데<br/>왜 저 가게만 눌릴까<br/><b style="color:#fff">답은 화면 안에 다 있어요</b></div></div></div>
<div class="foot"><span class="logo">VM<b>code</b></span><span>사장님용 2026 최신판  14쪽</span></div>
</div>''', 'cover')

# 시작
page('''<span class="kick">읽기 전에</span>
<h2>대행사가 매달 하는 일, 사실 대부분 이 10개예요</h2>
<p class="lead">플레이스 관리 대행을 맡기면 보통 매달 수십만원이 나가요 그런데 보고서를 펼쳐보면 하는 일은 정해져 있어요 키워드 넣고, 사진 바꾸고, 리뷰 답글 달고, 소식 올리는 일이에요</p>
<p>이 PDF는 그 일을 <mark>사장님이 직접 할 수 있게 화면 순서대로</mark> 정리했어요 어려운 건 AI한테 시키면 돼요 강마다 바로 붙여넣어 쓰는 AI 문장도 같이 넣었어요</p>
<ol class="toc" style="margin-top:4mm">
<li><b>01</b>손님은 가게 이름을 몰라요, 대표키워드 5칸<span>3쪽</span></li>
<li><b>02</b>업종 하나 잘못 고르면 검색에 안 떠요<span>4쪽</span></li>
<li><b>03</b>첫 사진 3장이 클릭을 정해요<span>5쪽</span></li>
<li><b>04</b>소개글 첫 줄을 인사말로 버리지 마세요<span>6쪽</span></li>
<li><b>05</b>메뉴판 사진만 올리면 네이버가 못 읽어요<span>7쪽</span></li>
<li><b>06</b>리뷰 답글, 3줄 공식이면 1분이에요<span>8쪽</span></li>
<li><b>07</b>리뷰를 사지 않고 늘리는 3가지<span>9쪽</span></li>
<li><b>08</b>저장 버튼 누르게 만드는 쿠폰 하나<span>10쪽</span></li>
<li><b>09</b>소식은 일주일에 한 번, AI로 5분<span>11쪽</span></li>
<li><b>10</b>월 몇만원짜리 트래픽, 사면 생기는 일<span>12쪽</span></li>
</ol>
<div class="box warn"><h4>먼저 알아두세요</h4><p>네이버는 검색 순위를 정하는 방법을 전부 공개하지 않아요 그래서 누가 상위노출을 약속하면 일단 의심하세요 이 PDF는 네이버가 공개한 기준과 현장에서 확인한 기본기만 다뤄요</p></div>''')

# 01
page('''<span class="kick red">01강</span>
<p class="hook">손님은 가게 이름을 몰라요<br/><em>대표키워드 5칸</em>이 간판이에요</p>
<p>처음 오는 손님은 상호를 치지 않아요 <mark>망원동 칼국수, 합정 회식</mark>처럼 동네와 메뉴를 쳐요 스마트플레이스 업체정보의 대표키워드 칸은 최대 5개까지 넣을 수 있고, 여기에 그 말을 넣는 거예요</p>
''' + scr('업체정보', '''<h6>업체정보</h6>
<div class="row"><span>업체명</span><div class="inp">망원 손칼국수</div></div>
<div class="row"><span>업종</span><div class="inp">음식점 &gt; 칼국수</div></div>
<div class="row"><span>대표키워드</span><div class="inp hl" data-n="1"><span class="tag">망원동칼국수</span><span class="tag">망원역맛집</span><span class="tag">손칼국수</span><span class="tag">바지락칼국수</span><span class="tag">망원동점심</span></div></div>
<div class="row"><span>상세설명</span><div class="inp ta">망원역 2번 출구 3분, 매일 아침 반죽하는 손칼국수</div></div>
<div style="text-align:right;margin-top:2mm"><span class="gbtn">저장</span></div>''', CAP) + '''
<div class="two"><div><h3>넣는 공식</h3><div class="chips"><span class="ok">동네+메뉴</span><span class="ok">역이름+맛집</span><span class="ok">대표메뉴</span><span class="ok">동네+상황</span></div></div>
<div><h3>빼야 할 것</h3><div class="chips"><span class="no">서울맛집</span><span class="no">최고</span><span class="no">상호 그대로</span><span class="no">가게와 무관한 말</span></div></div></div>
<div class="do3"><div><b>오늘 할 일 1</b>손님이 칠 말 10개를 종이에 적기</div><div><b>오늘 할 일 2</b>카톡 VMcode 채널에서 검색량 확인</div><div><b>오늘 할 일 3</b>5개 골라 저장, 소개글에도 같은 말 넣기</div></div>''')

# 02
page('''<span class="kick red">02강</span>
<p class="hook">업종 하나 잘못 고르면<br/>검색 결과에 <em>아예 안 떠요</em></p>
<p>손님이 망원동 칼국수를 치면 네이버는 먼저 <mark>업종이 칼국수인 가게</mark>부터 찾아요 업종을 한식으로 뭉뚱그려 두면 칼국수 검색에서 밀리기 쉬워요 가장 많이 파는 메뉴에 가장 가까운 업종을 고르세요</p>
''' + scr('업체정보', '''<h6>업종 선택</h6>
<div class="inp" style="margin-bottom:2mm">칼국수</div>
<div style="border:1px solid #E3E5E8;border-radius:1.2mm">
<div style="padding:1.4mm 3mm;border-bottom:1px solid #F0F1F3" class="hl" data-n="1"><b>음식점 &gt; 한식 &gt; 칼국수,만두</b></div>
<div style="padding:1.4mm 3mm;border-bottom:1px solid #F0F1F3;color:#777">음식점 &gt; 한식</div>
<div style="padding:1.4mm 3mm;color:#777">음식점 &gt; 국수</div></div>
<p class="small muted" style="margin:2mm 0 0">업종을 바꾸면 검수를 거칠 수 있어요</p>''', CAP) + '''
<div class="vs"><div class="bad"><h5>이러면 손해</h5>회 파는 집인데 한식<br/>필라테스인데 스포츠시설<br/>네일인데 뷰티</div><div class="good"><h5>이렇게</h5>회 파는 집은 생선회<br/>필라테스는 필라테스<br/>네일은 네일아트,네일샵</div></div>
<div class="box"><h4>확인하는 법</h4><p>내 메뉴로 네이버 지도를 검색해서 위쪽 가게 3곳을 눌러보세요 그 가게들 업종 이름이 정답에 가까워요</p></div>
<div class="do3"><div><b>오늘 할 일 1</b>지도에서 내 메뉴 검색</div><div><b>오늘 할 일 2</b>위쪽 3곳 업종 적기</div><div><b>오늘 할 일 3</b>내 업종과 다르면 수정 요청</div></div>''')

# 03
page('''<span class="kick red">03강</span>
<p class="hook">손님은 글을 안 읽어요<br/><em>첫 사진 3장</em>이 클릭을 정해요</p>
<p>지도 검색 결과에는 가게마다 사진이 몇 장씩 나란히 떠요 손님은 별점보다 사진을 먼저 봐요 <mark>대표 사진 순서</mark>는 스마트플레이스에서 사장님이 직접 정할 수 있어요</p>
<div style="display:flex;gap:6mm;align-items:flex-start;margin:2mm 0">''' + phone('망원동 칼국수', place('망원 손칼국수', '칼국수', '방문자리뷰 1,284  블로그리뷰 210', ('', 'd', ''), cls='hl') + place('OO칼국수', '칼국수', '방문자리뷰 12', ('g', 'g', 'g')) + place('△△국수', '국수', '방문자리뷰 88', ('g', '', 'g'))) + '''
<div style="flex:1"><h3 style="margin-top:0">대표 사진 3장 공식</h3>
<table><tr><th>순서</th><th>무엇을</th><th>이유</th></tr>
<tr><td>1번</td><td>대표메뉴 위에서 꽉 차게</td><td>무슨 집인지 0.5초 안에 보여요</td></tr>
<tr><td>2번</td><td>먹는 순간, 김, 단면</td><td>침 넘어가는 장면이 눌려요</td></tr>
<tr><td>3번</td><td>밝은 내부나 외관</td><td>찾아가도 되겠다는 믿음</td></tr></table>
<div class="box no"><h4>바로 바꿀 사진</h4><p>간판만 찍은 사진, 어두운 사진, 글씨 가득한 포스터, 사람 없는 빈 테이블</p></div>
<p class="cap">''' + MCAP + '''</p></div></div>
<div class="do3"><div><b>오늘 할 일 1</b>점심 전 자연광에 대표메뉴 10장</div><div><b>오늘 할 일 2</b>업체정보 사진 순서 바꾸기</div><div><b>오늘 할 일 3</b>경쟁 가게 첫 사진과 나란히 비교</div></div>''')

# 04
page('''<span class="kick red">04강</span>
<p class="hook">소개글 첫 줄을<br/><em>안녕하세요</em>로 버리고 있어요</p>
<p>상세설명은 손님이 가게를 눌렀을 때 맨 위에 짧게 보여요 첫 두 줄에 <mark>어디에 있고, 무엇이 대표이고, 왜 와야 하는지</mark>를 넣어야 해요 인사말은 아무도 안 읽어요</p>
<div class="vs"><div class="bad"><h5>흔한 소개글</h5>안녕하세요 정성을 다하는 OO입니다 항상 최선을 다하겠습니다 많은 방문 부탁드립니다</div><div class="good"><h5>바꾼 소개글</h5>망원역 2번 출구 3분, 매일 아침 직접 반죽하는 손칼국수집이에요 바지락 한 접시 가득 넣은 바지락칼국수가 대표메뉴예요 혼밥석 6자리, 아이 의자 있어요</div></div>
<h3>AI한테 이렇게 시키세요</h3>
<div class="prompt"><span class="t">ChatGPT나 Claude에 그대로 붙여넣기</span>너는 네이버 플레이스 소개글을 쓰는 사람이야
우리 가게 정보는 아래와 같아
가게 이름 <b>망원 손칼국수</b>
위치 <b>망원역 2번 출구 3분</b>
대표메뉴 <b>바지락칼국수, 김치만두</b>
자랑할 점 <b>매일 아침 직접 반죽, 혼밥석, 주차 2대</b>
손님이 검색할 말 <b>망원동칼국수, 망원역맛집</b>

첫 문장에 위치와 대표메뉴를 넣고, 400자 안쪽으로 써줘
과장, 최고, 1등 같은 말은 빼줘</div>
<div class="do3"><div><b>오늘 할 일 1</b>위 문장에 우리 가게 정보 넣기</div><div><b>오늘 할 일 2</b>AI가 쓴 글에서 사실 아닌 말 지우기</div><div><b>오늘 할 일 3</b>상세설명에 붙여넣고 저장</div></div>''')

# 05
page('''<span class="kick red">05강</span>
<p class="hook">메뉴판 사진만 올리면<br/>네이버는 <em>글자를 못 읽어요</em></p>
<p>메뉴를 사진 한 장으로만 올린 가게가 정말 많아요 손님이 바지락칼국수를 검색해도 사진 속 글자는 검색에 잘 안 걸려요 <mark>메뉴 이름과 가격을 글자로 하나씩</mark> 넣고, 잘 팔리는 2~3개는 대표로 표시하세요</p>
''' + scr('업체정보', '''<h6>메뉴 관리</h6>
<div class="row" style="grid-template-columns:12mm 1fr 18mm 14mm"><i class="ph" style="height:10mm"></i><div><b>바지락칼국수</b><br/><span class="muted">바지락 가득, 매일 아침 반죽</span></div><div>9,000원</div><div class="hl" data-n="1"><span class="tag">대표</span></div></div>
<div class="row" style="grid-template-columns:12mm 1fr 18mm 14mm"><i class="ph d" style="height:10mm"></i><div><b>김치만두 5개</b><br/><span class="muted">직접 빚는 손만두</span></div><div>6,000원</div><div><span class="tag">대표</span></div></div>
<div class="row" style="grid-template-columns:12mm 1fr 18mm 14mm"><i class="ph g" style="height:10mm"></i><div><b>보리밥</b></div><div>2,000원</div><div></div></div>
<div style="text-align:right;margin-top:2mm"><span class="wbtn">+ 메뉴 추가</span> <span class="gbtn">저장</span></div>''', CAP) + '''
<ul class="check">
<li>메뉴 이름은 손님이 부르는 말로 (시그니처1 대신 바지락칼국수)</li>
<li>가격은 비워두지 않기, 비우면 비싼 집으로 보여요</li>
<li>대표메뉴마다 사진 한 장씩 짝 맞추기</li>
<li>메뉴판 사진은 따로 한 장 더, 글자 메뉴를 대신하지는 못해요</li></ul>
<div class="do3"><div><b>오늘 할 일 1</b>잘 팔리는 순서대로 메뉴 적기</div><div><b>오늘 할 일 2</b>글자 메뉴로 다시 등록</div><div><b>오늘 할 일 3</b>대표 2~3개 표시</div></div>''')

# 06
page('''<span class="kick red">06강</span>
<p class="hook">리뷰 답글 안 다는 가게,<br/>손님은 <em>주인이 없는 집</em>으로 봐요</p>
<p>답글은 쓴 손님보다 <mark>나중에 읽는 손님</mark>을 위해 다는 거예요 길 필요 없어요 3줄 공식이면 1분이에요 불만 리뷰일수록 더 빨리 다세요</p>
''' + scr('리뷰', '''<h6>방문자 리뷰</h6>
<div style="padding:1.5mm 0;border-bottom:1px solid #F0F1F3"><b>ha***</b> <span class="muted">12.18 영수증</span><br/>국물이 진하고 바지락이 정말 많아요 다만 점심엔 웨이팅이 좀 있어요</div>
<div class="inp ta hl" data-n="1" style="margin-top:2mm">와주셔서 감사해요 바지락 아끼지 않는 게 저희 고집이에요<br/>점심 웨이팅은 11시 40분 전에 오시면 거의 없어요<br/>다음엔 김치만두도 꼭 같이 드셔보세요</div>
<div style="text-align:right;margin-top:2mm"><span class="gbtn">답글 등록</span></div>''', CAP) + '''
<div class="two"><div><h3>3줄 공식</h3><ol><li>감사 한마디</li><li>리뷰 속 내용 하나 짚기</li><li>다음에 올 이유 하나</li></ol></div>
<div><h3>AI 한 줄 명령</h3><div class="prompt" style="margin:0"><span class="t">리뷰를 붙여넣고 아래 문장 추가</span>이 리뷰에 사장님 답글을 3줄로 써줘 감사, 리뷰 내용 하나 언급, 다음 방문 이유 순서로 복붙한 티 안 나게</div></div></div>
<div class="do3"><div><b>오늘 할 일 1</b>답글 없는 리뷰 개수 세기</div><div><b>오늘 할 일 2</b>최근 10개부터 3줄로 달기</div><div><b>오늘 할 일 3</b>매일 마감 후 5분 루틴 만들기</div></div>''')

# 07
page('''<span class="kick red">07강</span>
<p class="hook">리뷰, 사지 마세요<br/><em>공짜로 늘리는 방법</em>이 3개 있어요</p>
<p>리뷰 개수는 손님이 가게를 고르는 가장 큰 이유예요 그래서 돈 주고 사는 유혹이 커요 그런데 네이버는 2025년에도 <mark>리뷰 조작과 검색 왜곡에 페널티</mark>를 주겠다고 공지했어요 걸리면 그동안 쌓은 게 같이 날아가요</p>
<table><tr><th style="width:28%">방법</th><th>어떻게</th><th style="width:22%">비용</th></tr>
<tr><td><b>1 영수증 리뷰 안내</b></td><td>계산할 때 영수증 건네며 한마디, 영수증 사진으로 리뷰 쓰는 법을 테이블 안내문에</td><td>0원</td></tr>
<tr><td><b>2 리뷰 QR</b></td><td>스마트플레이스에서 우리 가게 리뷰 쓰기 QR을 받아 계산대, 테이블에 붙이기</td><td>출력비</td></tr>
<tr><td><b>3 단골 부탁</b></td><td>자주 오는 손님에게 직접 부탁, 대가 없이 솔직하게 써달라고</td><td>0원</td></tr></table>
<div class="box no"><h4>이러면 위험해요</h4><ul><li>방문하지 않은 사람에게 돈 주고 리뷰 받기</li><li>별점 5개, 좋은 말만 조건으로 서비스 주기</li><li>직원, 가족 계정으로 몰아서 쓰기</li></ul></div>
<div class="box"><h4>리뷰 이벤트를 하고 싶다면</h4><p>서비스를 줘도 되지만 <b>솔직한 리뷰면 다 된다</b>로 조건을 걸고, 대가를 받은 리뷰라는 걸 손님이 알 수 있게 하세요 자세한 기준은 4,900원 전자책에 정리했어요</p></div>
<div class="do3"><div><b>오늘 할 일 1</b>테이블 안내문 한 장 만들기</div><div><b>오늘 할 일 2</b>리뷰 QR 출력해서 계산대에</div><div><b>오늘 할 일 3</b>계산할 때 한마디 연습</div></div>''')

# 08
page('''<span class="kick red">08강</span>
<p class="hook">한 번 온 손님을<br/><em>저장, 알림받기</em>로 묶어두세요</p>
<p>손님이 가게를 저장하거나 알림받기를 누르면 다음에 다시 찾기 쉬워져요 그냥 눌러달라고 하면 안 눌러요 <mark>누를 이유 하나</mark>를 주세요 플레이스 쿠폰이 그 이유예요</p>
''' + scr('쿠폰', '''<h6>쿠폰 만들기</h6>
<div class="row"><span>쿠폰 이름</span><div class="inp">김치만두 2개 서비스</div></div>
<div class="row"><span>받는 조건</span><div class="inp hl" data-n="1">알림받기 한 손님</div></div>
<div class="row"><span>사용 기간</span><div class="inp">2027.01.01 ~ 2027.01.31</div></div>
<div class="row"><span>사용 조건</span><div class="inp">2인 이상 식사 시</div></div>
<div style="text-align:right;margin-top:2mm"><span class="gbtn">쿠폰 발행</span></div>''', CAP + ', 쿠폰 받는 조건 선택지는 업종과 시기에 따라 달라요') + '''
<div class="vs"><div class="bad"><h5>안 눌리는 쿠폰</h5>전 메뉴 5% 할인<br/>첫 방문 10% 할인</div><div class="good"><h5>눌리는 쿠폰</h5>만두 2개 서비스<br/>음료 1잔 무료<br/>사진 찍으면 계란 추가</div></div>
<p>할인율보다 <b>눈에 보이는 물건</b>이 더 잘 눌려요 원가가 낮고 손님은 기분 좋은 걸 고르세요</p>
<div class="do3"><div><b>오늘 할 일 1</b>원가 1,000원 안쪽 서비스 고르기</div><div><b>오늘 할 일 2</b>알림받기 조건 쿠폰 발행</div><div><b>오늘 할 일 3</b>계산대에 쿠폰 안내 붙이기</div></div>''')

# 09
page('''<span class="kick red">09강</span>
<p class="hook">소식 탭이 비어 있으면<br/>손님은 <em>문 닫은 집</em>인지 의심해요</p>
<p>소식은 가게의 인스타 같은 곳이에요 알림받기 한 손님에게 새 소식이 가기도 해요 매일 할 필요 없어요 <mark>일주일에 한 번, 사진 한 장, 세 줄</mark>이면 충분해요</p>
<div style="display:flex;gap:5mm;align-items:flex-start">
<div style="flex:1">''' + scr('소식', '''<h6>소식 쓰기</h6>
<div class="row"><span>사진</span><div><i class="ph" style="display:inline-block;width:14mm;height:14mm"></i></div></div>
<div class="row"><span>내용</span><div class="inp ta hl" data-n="1">이번 주부터 굴칼국수 시작해요<br/>통영 굴만 써요, 2월까지만 해요<br/>알림받기 쿠폰으로 만두 2개 드려요</div></div>
<div style="text-align:right;margin-top:2mm"><span class="gbtn">등록</span></div>''', CAP) + '''</div></div>
<h3>이번 주에 쓸 거리 6개</h3>
<div class="chips"><span>새 메뉴</span><span>제철 재료</span><span>휴무 안내</span><span>쿠폰 시작</span><span>손님 리뷰 소개</span><span>준비하는 모습</span></div>
<div class="prompt"><span class="t">AI 한 번에 4주치</span>우리 가게는 <b>망원역 칼국수집</b>이야 네이버 플레이스 소식에 올릴 글을 4주치 써줘
한 편은 3줄, 첫 줄에 이번 주 소식, 둘째 줄에 이유, 셋째 줄에 오라는 이유
주제는 <b>제철 굴칼국수, 휴무 안내, 쿠폰, 단골 리뷰</b></div>
<div class="do3"><div><b>오늘 할 일 1</b>요일 하나 정하기 (월요일 오전 추천)</div><div><b>오늘 할 일 2</b>AI로 4주치 미리 쓰기</div><div><b>오늘 할 일 3</b>사진만 그 주에 찍어 올리기</div></div>''')

# 10
page('''<span class="kick red">10강</span>
<p class="hook">월 몇만원짜리 <em>플레이스 트래픽</em>,<br/>사면 생기는 일</p>
<p>검색하면 플레이스 순위 올려준다는 상품이 많아요 대부분 <mark>여러 사람이나 프로그램이 내 가게를 대신 검색하고 눌러주는</mark> 방식이에요 처음 몇 주는 순위가 오르는 것처럼 보이기도 해요</p>
<table><tr><th style="width:30%">처음 듣는 말</th><th>실제로 생기는 일</th></tr>
<tr><td>2주면 1페이지</td><td>멈추면 다시 내려가요 그래서 매달 다시 사게 돼요</td></tr>
<tr><td>실제 사람이 눌러요</td><td>보상 받고 누르는 사람이라 방문, 저장, 리뷰로 이어지지 않아요</td></tr>
<tr><td>안전한 방식이에요</td><td>네이버는 검색 왜곡을 페널티 대상으로 공지했어요 위험은 가게가 져요</td></tr>
<tr><td>다들 해요</td><td>옆 가게도 하면 둘 다 돈만 나가요</td></tr></table>
<div class="box warn"><h4>그럼 대행사는 왜 쓰나요</h4><p>대행사도 이런 상품을 끼워 파는 곳이 있어요 견적서에 트래픽, 슬롯, 유입 같은 말이 있으면 무엇을 누가 몇 번 누르는지 꼭 물어보세요</p></div>
<div class="box do"><h4>그 돈이면 차라리</h4><p>네이버 플레이스 광고를 하루 몇천원부터 직접 켜보세요 진짜 손님이 누르고, 누가 눌렀는지 통계로 보여요 켜는 법은 4,900원 전자책에 화면 순서대로 넣었어요</p></div>
<div class="do3"><div><b>오늘 할 일 1</b>받은 견적서에서 트래픽 단어 찾기</div><div><b>오늘 할 일 2</b>무엇을 몇 번 하는지 물어보기</div><div><b>오늘 할 일 3</b>그 돈으로 1~9강부터 하기</div></div>''')

# 마무리
page('''<span class="kick">여기까지 하셨다면</span>
<h2>10개 다 하면 대행사 보고서의 절반은 끝난 거예요</h2>
<p class="lead">나머지 절반은 순서와 반복이에요 무엇을 어느 주에 할지, 숫자는 어디서 보는지, 돈을 쓴다면 어디에 써야 하는지예요</p>
<h3>4,900원 전자책에 이어지는 내용</h3>
<ul class="check">
<li>플레이스 세팅 30항목 체크리스트, 우리 가게 점수 매기기</li>
<li>대표키워드 찾는 법, 검색광고 키워드 도구 화면 순서대로</li>
<li>업종별 소개글 템플릿 6개 (음식점, 카페, 미용, 병원, 학원, 운동)</li>
<li>악성 리뷰 대응 순서와 답글 예시 12개</li>
<li>스마트플레이스 통계에서 손님이 무슨 말로 들어왔는지 보는 법</li>
<li>플레이스 광고 하루 5천원으로 켜는 법</li>
<li>체험단, 기자단, 트래픽 차이와 견적서 보는 법</li>
<li>바로 쓰는 AI 명령 문장 12개, 주간 15분 루틴표</li></ul>
<div class="box"><h4>받는 법</h4><p>VMcode 홈페이지 또는 카카오톡 VMcode 채널에서 전자책 구매라고 보내주세요 입금 확인 후 PDF를 바로 보내드려요</p></div>''')

page('''<div class="inner">
<p class="kicker">다음 단계</p>
<h2>혼자 할지, 맡길지 고르세요</h2>
<p>무료 10강으로 시작하고, 더 필요할 때만 한 칸씩 올라오세요</p>
<div class="tiers">
<div class="on">전자책<b>4,900원</b>플레이스 완전정복<br/>세팅 30항목, AI 명령 12개, 광고 켜는 법</div>
<div>실무 매뉴얼<b>50,000원</b>대행사가 쓰는 도구와 순서<br/>체험단, 광고, 리뷰 운영 전부</div>
<div>대행<b>300,000원</b>플레이스 세팅 대신 해드림<br/>키워드, 사진, 소개글, 메뉴, 쿠폰</div></div>
<a class="kakao" href="https://pf.kakao.com/_PxhTPn/chat">카톡으로 받기</a>
<p style="margin-top:8mm" class="small">이 자료는 2026년 12월 기준이에요 네이버 화면과 정책은 바뀔 수 있어요 바뀌면 고쳐서 다시 올려요</p>
<p class="logo" style="margin-top:6mm">VM<b>code</b></p>
</div>''', 'end')

# 조립
n = len(pages)
out = ['<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"/><title>' + TITLE + ' | VMcode</title><link rel="stylesheet" href="book.css"/></head><body>']
for i, (cls, body) in enumerate(pages, 1):
    run = '' if cls in ('cover', 'end') else f'<div class="running"><span>{TITLE}</span><span>VMcode</span></div>'
    fol = '' if cls == 'cover' else f'<div class="folio"><span>VMcode 무료 강의</span><span>{i} / {n}</span></div>'
    out.append(f'<section class="page {cls}">{run}{body}{fol}</section>')
out.append('</body></html>')
open(OUT, 'w').write('\n'.join(out))
print(OUT, n, 'pages')
