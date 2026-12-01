// 블로그 글 조립: 첨부 프롬프트의 순서(제목-도입-목차-본문-단계-비교-경험-결론-CTA-메타)와 점검 항목을 구현한다.
window.Blog = (function () {
  var S = Studio;
  var LINK = {
    iros: ['인터넷등기소', 'https://www.iros.go.kr'], rt: ['국토교통부 실거래가 공개시스템', 'https://rt.molit.go.kr'], eum: ['토지이음(토지이용계획)', 'https://www.eum.go.kr'],
    hug: ['주택도시보증공사', 'https://www.khug.or.kr'], law: ['국가법령정보센터', 'https://www.law.go.kr'], fee: ['서울부동산정보광장 중개보수 요율표', 'https://land.seoul.go.kr/land/broker/brokerageCommission.do'], gw: ['관악구청', 'https://www.gwanak.go.kr']
  };
  // 모든 문장은 service-policy.md / faq.md에 있는 기준만 사용
  var GUIDE = {
    rent: { steps: [['계약 전', '등기사항증명서에서 소유자와 근저당을 확인합니다. 다가구주택은 다른 임차인의 선순위 보증금도 확인합니다.'], ['계약 당일', '등기부를 다시 확인하고 소유자 명의 계좌로 계약금을 보냅니다.'], ['계약 후 30일 이내', '보증금 6천만 원 초과 또는 월차임 30만 원 초과이면 주택 임대차 신고를 합니다.'], ['잔금 당일', '등기부 변동, 시설 상태, 관리비 정산을 확인합니다.'], ['입주 당일', '전입신고와 확정일자를 처리합니다. 전입신고 기한은 전입한 날부터 14일입니다.']],
      cmp: { head: ['구분', '전세', '월세'], rows: [['매달 내는 돈', '관리비 중심', '월차임과 관리비'], ['먼저 확인할 것', '선순위 권리, 반환보증 가입 조건', '관리비 항목, 매달 총비용'], ['중개보수 거래금액', '보증금', '보증금 + 월차임×100 (5천만 원 미만이면 ×70)'], ['이런 상황이라면', '월 지출을 줄이고 싶을 때', '보증금을 적게 두고 싶을 때']] }, links: ['iros', 'hug', 'law'] },
    room: { cmp: { head: ['구분', '다가구주택', '다세대주택'], rows: [['소유권', '건물 전체가 하나', '호실별로 나뉨'], ['보증금 위험 확인', '건물 전체 임차인의 선순위 보증금', '해당 호실의 등기와 권리'], ['서류', '건물 등기부, 건축물대장', '호실 등기부, 건축물대장'], ['이런 상황이라면', '다른 호실 보증금까지 확인할 수 있을 때', '호실별 권리를 따로 확인하고 싶을 때']] }, links: ['iros', 'hug', 'law'] },
    sale: { steps: [['계약 전', '등기사항증명서, 건축물대장, 토지이용계획을 확인합니다. 아파트는 토지거래허가 대상 여부를 관악구청에서 확인합니다.'], ['계약 당일', '등기부를 다시 확인하고 소유자 명의 계좌로 계약금을 보냅니다.'], ['계약 후 30일 이내', '부동산 거래신고를 합니다. 중개거래는 개업공인중개사가 신고합니다.'], ['잔금 당일', '등기부 변동, 근저당 말소, 관리비와 공과금 정산을 확인합니다.'], ['잔금 후 60일 이내', '소유권이전등기를 신청하고 취득세를 신고하고 납부합니다.']],
      cmp: { head: ['구분', '아파트', '오피스텔'], rows: [['중개보수 상한', '금액별 0.4~0.7% (2억 원 이상)', '85㎡ 이하 설비 구비 0.5%, 그 외 0.9%'], ['먼저 확인할 것', '토지거래허가, 대지권', '업무용·주거용, 전입 가능 여부'], ['세금 확인', '취득세, 주택 수', '부가가치세, 주택 수 포함 여부'], ['이런 상황이라면', '주거용 권리와 실거래를 비교할 때', '용도와 세금을 함께 검토할 때']] }, links: ['iros', 'rt', 'eum', 'gw'] },
    shop: { steps: [['계약 전', '희망 업종의 영업 가능 여부, 건축물 용도, 전기 용량, 배수와 소방 시설을 확인합니다.'], ['조건 협의', '보증금, 월차임, 관리비, 부가가치세, 권리금을 나누어 확인합니다.'], ['계약 당일', '등기부와 건축물대장을 확인하고 원상복구 범위를 계약서에 적습니다.'], ['인도 후', '건물을 인도받고 사업자등록을 신청합니다. 그다음 날부터 대항력이 생깁니다.'], ['만료 6개월 전부터', '계약갱신요구와 권리금 회수 시기를 확인합니다.']],
      cmp: { head: ['구분', '신규 입점', '기존 영업 인수'], rows: [['먼저 확인할 것', '업종 허가, 시설 설치 조건', '시설 상태, 권리금 조건'], ['비용', '시설 공사 비용', '권리금과 보수 비용'], ['임대인 협의', '업종과 공사 범위', '신규 임대차 조건'], ['이런 상황이라면', '원하는 구조로 만들 때', '기존 시설을 활용할 때']] }, links: ['law', 'eum', 'iros'] },
    fee: { steps: [['1단계', '거래금액을 정합니다. 월세는 보증금 + 월차임×100으로 계산합니다.'], ['2단계', '결과가 5천만 원 미만이면 보증금 + 월차임×70으로 다시 계산합니다.'], ['3단계', '중개대상물과 금액에 맞는 상한요율을 곱합니다.'], ['4단계', '한도액이 있으면 한도액을 넘지 않는지 확인합니다.'], ['5단계', '부가가치세와 지급 시기를 계약 전에 확인합니다.']],
      cmp: { head: ['구분', '매매 상한', '임대차 상한'], rows: [['주택 2억~9억 원 미만', '0.4%', '6억 원 미만 0.3%, 6억 원 이상 0.4%'], ['주택 9억~12억 원 미만', '0.5%', '0.4%'], ['오피스텔 85㎡ 이하, 설비 구비', '0.5%', '0.4%'], ['상가·그 외 오피스텔', '0.9%', '0.9%']] }, links: ['fee', 'law'] },
    inv: { steps: [['1단계', '실거래가와 호가를 구분합니다. 실거래가는 국토교통부에서 확인합니다.'], ['2단계', '등기부, 건축물대장, 토지이용계획을 확인합니다.'], ['3단계', '토지거래허가 대상과 실거주 의무를 관악구청에서 확인합니다.'], ['4단계', '연간 월세에서 공실, 이자, 세금, 수선비, 중개보수를 뺍니다.'], ['5단계', '대출은 금융기관, 세금은 세무사에게 확인합니다.']],
      cmp: { head: ['구분', '실거래가', '호가'], rows: [['의미', '신고된 거래 금액', '매도인이 희망하는 금액'], ['시점', '계약일 기준, 신고기한 30일', '현재 광고 시점'], ['주의할 점', '층, 면적, 직거래 여부 확인', '실제 거래 금액과 다를 수 있음'], ['이런 상황이라면', '지난 거래를 비교할 때', '현재 매물을 확인할 때']] }, links: ['rt', 'eum', 'gw'] },
    base: { steps: [['1단계', '거래 형태, 지역, 예산, 입주일을 정리합니다.'], ['2단계', '중개사무소 등록 여부를 확인합니다.'], ['3단계', '현장과 공적 장부를 확인합니다.'], ['4단계', '중개보수와 비용을 계약 전에 확인합니다.'], ['5단계', '계약서와 확인·설명서를 받아 보관합니다.']],
      cmp: { head: ['구분', '소속공인중개사', '중개보조원'], rows: [['자격', '공인중개사 자격 있음', '자격 요건 다름'], ['업무', '중개 업무 수행', '현장 안내 등 단순 보조'], ['고객에게 알릴 것', '소속 사무소', '중개보조원이라는 사실'], ['이런 상황이라면', '계약 조건을 상담할 때', '현장 안내를 받을 때']] }, links: ['law', 'gw'] }
  };
  GUIDE.room.steps = GUIDE.rent.steps;
  function guide(H) { return GUIDE[{ '전세와 월세': 'rent', '원투룸과 오피스텔': 'room', '매매 계약': 'sale', '상가': 'shop', '중개보수와 정산': 'fee', '일반투자자': 'inv' }[H.length ? H[0].f.c : ''] || 'base']; }
  function guideOf(topic, H) { if (H.length) return guide(H); return /상가|점포/.test(topic) ? GUIDE.shop : /전세|월세/.test(topic) ? GUIDE.rent : /투자|시세/.test(topic) ? GUIDE.inv : /매매/.test(topic) ? GUIDE.sale : GUIDE.base; }
  var READER = { all: '부동산 거래를 준비하는 분', investor: '투자를 검토하는 일반투자자', agent: '공동중개를 준비하는 공인중개사' };
  var DISC = { own: '이 글은 SK부동산이 운영하는 블로그의 정보성 글입니다.', none: '이 글은 원고료나 협찬을 받지 않고 작성했습니다.', spon: '이 글은 업체로부터 경제적 대가를 받아 작성했습니다.', buy: '이 글은 직접 비용을 내고 이용한 경험으로 작성했습니다.' };
  function cut(t, n) { return t.length <= n ? t : t.slice(0, n - 1) + '…'; }
  function headline(topic, kw, n) {
    var t = S.merge(kw, topic);
    return cut(/\d가지/.test(t) ? t : /(사항|체크리스트|주의점)$/.test(t) ? t + ' ' + n + '가지' : t + ', 꼭 확인할 ' + n + '가지', 45);
  }
  function base(topic, o) {
    var H = S.find(topic, o.count || 5); if (!H.length) return null;
    var K = S.splitKeywords(o.keywords, topic, H), kw = K.ok[0] || topic, g = guide(H), n = H.length, qa = o.tone === 'qa', brief = o.tone === 'brief';
    var sit = o.situation ? o.situation + (/(분|사람|고객|임차인|매수인|직장인|학생|부부|투자자|사장님|중개사)$/.test(o.situation) ? '' : ' 상황인 분') : READER[o.reader];
    var d = {
      title: headline(topic, kw, n),
      meta: cut(kw + '에 관해 확인할 내용 ' + n + '가지를 정리했습니다. 단계별 순서, 상황별 비교, 공식 확인처를 ' + S.AS_OF + ' 기준으로 안내합니다.', 160),
      intro: ['이 글은 ' + sit + '을 위한 안내입니다. ' + kw + '에서 먼저 확인할 내용과 순서를 정리했습니다.', '읽고 나면 무엇을, 언제, 어디에서 확인할지 정할 수 있습니다.'],
      summary: H.slice(0, 3).map(function (h) { return h.f.q + ' ' + h.body[0]; }),
      sections: H.map(function (h) { return { heading: (qa ? 'Q. ' : '') + h.f.q, paragraphs: brief || h.body.length < 3 ? h.body.slice(0, brief ? 2 : 9) : h.body.slice(0, 1), bullets: brief || h.body.length < 3 ? [] : h.body.slice(1), answer: qa }; }),
      steps: g.steps, compare: g.cmp, experience: exp(o.experience),
      market: S.market(topic) ? S.marketText() : [],
      conclusion: [kw + '의 핵심은 계약 전에 사실을 확인하고 기록으로 남기는 것입니다.', '한 번에 모두 확인하기 어렵다면 위의 순서대로 하나씩 확인하세요.'],
      question: '지금 준비하는 계약에서 아직 확인하지 못한 항목은 무엇인가요?',
      cta: '궁금한 점이나 직접 겪은 사례를 댓글로 남겨 주세요. 확인한 뒤 답변하겠습니다.',
      hashtags: K.ok.concat(S.tags(topic, H)).map(function (t) { return t.replace(/\s/g, ''); }).filter(function (t, i, a) { return a.indexOf(t) === i; }).slice(0, 10),
      source: '기본 생성 (SK부동산 FAQ ' + H.map(function (h) { return 'Q' + h.f.n; }).join(', ') + ')', dropped: K.no
    };
    if (o.tone === 'friendly') tone(d, S.friendly);
    return finish(d, topic, o, g, kw);
  }
  function exp(t) { return String(t || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function tone(d, f) {
    ['intro', 'summary', 'market', 'conclusion'].forEach(function (k) { d[k] = d[k].map(f); });
    d.sections.forEach(function (s) { s.paragraphs = s.paragraphs.map(f); s.bullets = s.bullets.map(f); });
    d.steps = d.steps.map(function (s) { return [s[0], f(s[1])]; }); d.meta = f(d.meta); d.cta = f(d.cta).replace('답변하겠습니다', '답변할게요');
  }
  function finish(d, topic, o, g, kw) {
    d.kw = kw; d.keywords = o.keywords; d.topic = topic; d.disc = DISC[o.disc] || DISC.own; d.links = g.links.map(function (k) { return LINK[k]; });
    d.photo = ['대표 이미지: 사무소 또는 현장에서 직접 찍은 사진', '단계별 안내 앞: 확인한 서류 사진(이름, 주소, 번호는 가리기)', '경험 단락: 방문 순서대로 찍은 사진과 설명'];
    return d;
  }
  // ---- AI ----
  var T = S.T;
  var SCHEMA = T.obj({ title: T.str, meta: T.str, intro: T.arr, summary: T.arr, sections: { type: 'array', items: T.obj({ heading: T.str, paragraphs: T.arr, bullets: T.arr }) }, steps: { type: 'array', items: T.obj({ when: T.str, what: T.str }) }, compare: T.obj({ head: T.arr, rows: { type: 'array', items: T.arr } }), experience: T.arr, conclusion: T.arr, question: T.str, cta: T.str, hashtags: T.arr, photo_ideas: T.arr });
  var TONE = { pro: '전문적이고 신뢰감 있는 합니다체', friendly: '친근한 해요체', brief: '핵심만 짧게 쓰는 합니다체', qa: '소제목이 질문이고 본문이 답인 문답형 합니다체' };
  var RULE = '\n\n# 블로그 작성 기준\n' +
    '구조: 검색 의도에 맞는 제목(45자 이내, 핵심 키워드를 앞쪽에) → 도입부 → 핵심 요약 3개 → 본문 소제목(최소 3개) → 단계별 실행 안내 → 대안 비교표 → 직접 경험 → 결론과 생각할 거리 → 과하지 않은 행동 유도 → 메타 설명(160자 이내).\n' +
    '좋은 글의 기준: 신뢰할 수 있는 정보, 솔직한 경험, 독창적인 관점, 충분한 깊이, 좋은 가독성(짧은 문단, 목록).\n' +
    '독자와 목적: 누가, 언제, 어떤 상황에서 이 글을 찾는지 정하고 그 상황에 필요한 실용 정보를 준다.\n' +
    '절차: 시간 순서로 구체적으로 쓴다. 비교: 대안의 차이와 상황별 선택 기준을 쓴다. 근거: 자료의 숫자와 기준일을 쓴다.\n' +
    '경험: <경험>에 적힌 내용만 시간 순서로 다듬어 experience에 쓴다. 비어 있으면 experience는 빈 배열이다. 경험, 사례, 후기, 결과를 절대 만들지 않는다.\n' +
    '피할 것: 베끼기와 짜깁기, 키워드 반복, 주제와 무관한 키워드, 과한 홍보, 누구나 쓸 수 있는 일반론, 확인되지 않은 정보, URL 작성.\n' +
    '핵심 키워드는 제목, 도입부, 소제목 하나, 결론에 자연스럽게 쓴다. 주제와 관련 없는 키워드는 쓰지 않는다.\n' +
    '제출 전에 독자·목적, 절차, 비교, 경험의 진실성, 근거, 가독성을 스스로 점검하고 부족한 부분을 고친 결과만 낸다.\n' +
    'photo_ideas에는 글의 흐름에 맞는 사진 위치와 내용을 3개 제안한다. compare.head는 3칸, 각 행도 3칸이다.';
  async function ai(topic, o, key) {
    var H = S.find(topic, 5), g = guideOf(topic, H);
    var r = await S.call({
      system: S.SYS + RULE, schema: SCHEMA,
      prompt: '<자료 기준일="' + S.AS_OF + '">\n' + S.refText(topic) + '\n' + S.marketText().join(' ') + '\n단계: ' + g.steps.map(function (x) { return x.join(': '); }).join(' / ') + '\n</자료>\n<주제>' + topic + '</주제>\n<핵심키워드>' + (o.keywords.join(', ') || topic) + '</핵심키워드>\n<독자>' + READER[o.reader] + (o.situation ? ' / ' + o.situation : '') + '</독자>\n<경험>' + (o.experience || '') + '</경험>\n말투: ' + TONE[o.tone] + '\n본문 소제목 ' + o.count + '개로 블로그 글을 작성하세요.'
    }, key);
    var d = r.data; d.steps = d.steps.map(function (x) { return [x.when, x.what]; }); d.market = []; d.dropped = []; if (!exp(o.experience).length) d.experience = [];
    d.compare.rows = d.compare.rows.map(function (x) { return x.slice(0, d.compare.head.length); });
    d.hashtags = d.hashtags.map(function (t) { return t.replace(/^#+|\s/g, ''); }).slice(0, 10); d.source = 'AI 생성 초안 (' + r.model + '). 사실 확인이 필요합니다.';
    var ph = d.photo_ideas; finish(d, topic, o, g, o.keywords[0] || topic); if (ph.length) d.photo = ph; return d;
  }
  // ---- 본문 HTML ----
  function html(d, figs) {
    var e = S.esc, p = function (x) { return '<p>' + e(x) + '</p>'; }, ul = function (a) { return a.length ? '<ul>' + a.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' : ''; };
    var fig = function (i) { var f = figs[i]; return f ? '<figure><img src="' + f.src + '" alt="' + e(f.alt) + '"><figcaption>' + e(f.cap) + '</figcaption></figure>' : ''; };
    var heads = d.sections.map(function (s) { return s.heading; }).concat(d.market.length ? ['자료로 보는 관악구 아파트'] : [], d.steps.length ? ['단계별로 확인하기'] : [], d.compare.rows.length ? ['상황별로 비교하기'] : [], d.experience.length ? ['직접 겪은 과정'] : [], ['마무리']);
    var h = d.intro.map(p).join('') + '<div class="q"><b>핵심 요약</b>' + ul(d.summary) + '</div>' + fig(0) + '<h2>목차</h2><ol>' + heads.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol>';
    h += d.sections.map(function (s) { return '<h2>' + e(s.heading) + '</h2>' + s.paragraphs.map(function (x, i) { return p((s.answer && !i ? 'A. ' : '') + x); }).join('') + ul(s.bullets || []); }).join('');
    if (d.market.length) h += '<h2>자료로 보는 관악구 아파트</h2>' + d.market.map(p).join('');
    if (d.steps.length) h += '<h2>단계별로 확인하기</h2>' + fig(1) + '<ol>' + d.steps.map(function (s) { return '<li><b>' + e(s[0]) + '</b> ' + e(s[1]) + '</li>'; }).join('') + '</ol>';
    if (d.compare.rows.length) h += '<h2>상황별로 비교하기</h2>' + fig(2) + '<table><thead><tr>' + d.compare.head.map(function (x) { return '<th>' + e(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + d.compare.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + e(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    if (d.experience.length) h += '<h2>직접 겪은 과정</h2>' + d.experience.map(p).join('');
    h += '<h2>마무리</h2>' + d.conclusion.map(p).join('') + '<p><b>생각해 볼 점.</b> ' + e(d.question) + '</p>' + p(d.cta);
    h += '<h2>확인할 수 있는 곳</h2><ul>' + d.links.map(function (l) { return '<li><a href="' + l[1] + '">' + e(l[0]) + '</a></li>'; }).join('') + '<li><a href="https://estateagency-ctrl.github.io/sk-realestate/index.html#faq">SK부동산 자주 묻는 질문</a></li></ul>';
    h += '<p class="f">' + e(d.disc) + ' ' + e(S.NOTICE) + ' 문의: ' + e(SITE.office) + ' ' + e(SITE.phone) + '</p><p>' + d.hashtags.map(function (t) { return '#' + e(t); }).join(' ') + '</p>';
    return h;
  }
  // ---- 안내 이미지(본문 내용으로 직접 그림, 저작권 부담 없음) ----
  var F = 'Manrope,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function on(h) { return lum(h) > .3 ? '#0F172A' : '#FFFFFF'; }
  function wrap(g, t, w) { var out = [], line = ''; String(t).split(' ').forEach(function (x) { var n = line ? line + ' ' + x : x; if (g.measureText(n).width <= w) { line = n; return; } if (line) out.push(line); line = ''; while (g.measureText(x).width > w) { var i = x.length - 1; while (i > 1 && g.measureText(x.slice(0, i)).width > w) i--; out.push(x.slice(0, i)); x = x.slice(i); } line = x; }); out.push(line); return out; }
  function panel(title, rows, color, cols) {
    var W = 900, M = 44, cv = document.createElement('canvas'), g = cv.getContext('2d'), lay = [], y = 120;
    rows.forEach(function (r, ri) { var cw = (W - M * 2) / (cols || 1), cells = r.map(function (t, i) { var big = cols ? (ri === 0 || i === 0) : i === 0; g.font = (big ? '700 ' : '400 ') + (cols ? 24 : 27) + 'px ' + F; return { L: wrap(g, t, cols ? cw - 28 : W - M * 2 - (i ? 200 : 0) - 30), big: big }; }); var h; if (cols) h = Math.max.apply(null, cells.map(function (c) { return c.L.length; })) * 34 + 30; else h = (cells[1] ? Math.max(cells[1].L.length, 1) : cells[0].L.length) * 38 + 34; lay.push({ y: y, h: h, c: cells }); y += h + (cols ? 0 : 12); });
    cv.width = W; cv.height = y + 64; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, cv.height); g.fillStyle = color; g.fillRect(0, 0, W, 92);
    g.fillStyle = on(color); var fs = 36; do { g.font = '700 ' + fs + 'px ' + F; fs -= 2; } while (g.measureText(title).width > W - M * 2 && fs > 20); g.fillText(title, M, 58);
    lay.forEach(function (r, ri) {
      if (cols) { var cw = (W - M * 2) / cols; g.fillStyle = ri === 0 ? '#DDE9FF' : ri % 2 ? '#FFFFFF' : '#F8FAFC'; g.fillRect(M, r.y, W - M * 2, r.h); g.strokeStyle = '#CBD5E1'; g.strokeRect(M, r.y, W - M * 2, r.h); r.c.forEach(function (c, i) { g.font = (c.big ? '700 ' : '400 ') + '24px ' + F; g.fillStyle = '#0F172A'; c.L.forEach(function (l, k) { g.fillText(l, M + cw * i + 14, r.y + 36 + k * 34); }); }); }
      else { g.fillStyle = '#F1F5F9'; g.fillRect(M, r.y, W - M * 2, r.h); g.fillStyle = color; g.fillRect(M, r.y, 8, r.h); var two = r.c.length > 1; g.font = '700 25px ' + F; g.fillStyle = '#0F172A'; if (two) wrap(g, r.c[0].L.join(' '), 175).forEach(function (l, k) { g.fillText(l, M + 26, r.y + 44 + k * 32); }); g.font = '400 27px ' + F; (two ? r.c[1] : r.c[0]).L.forEach(function (l, k) { g.fillText(l, M + (two ? 220 : 28), r.y + 46 + k * 38); }); }
    });
    g.font = '400 20px ' + F; g.fillStyle = '#475569'; g.fillText('SK부동산 · ' + S.AS_OF + ' 기준 일반 정보', M, cv.height - 24);
    return cv.toDataURL('image/jpeg', .86);
  }
  async function figures(d, color) {
    try { var t = JSON.stringify([d.summary, d.steps, d.compare, d.title]); await Promise.race([Promise.all(['400', '700'].map(function (w) { return document.fonts.load(w + ' 27px "Noto Sans KR"', t); })), new Promise(function (r) { setTimeout(r, 4000); })]); } catch (e) {}
    return [
      { src: panel(d.kw + ' 핵심 요약', d.summary.map(function (x) { return [x]; }), color), alt: '핵심 요약: ' + d.summary.join(' '), cap: '핵심 요약 안내 이미지' },
      d.steps.length ? { src: panel('단계별 확인 순서', d.steps, color), alt: '단계별 순서: ' + d.steps.map(function (x) { return x.join(' '); }).join(' / '), cap: '단계별 확인 순서 안내 이미지' } : null,
      d.compare.rows.length ? { src: panel('상황별 비교', [d.compare.head].concat(d.compare.rows), color, d.compare.head.length), alt: '비교: ' + d.compare.rows.map(function (x) { return x.join(', '); }).join(' / '), cap: '상황별 비교 안내 이미지' } : null
    ];
  }
  // ---- 점검표 ----
  function review(x) {
    var t = x.text, k = x.kw, n = k ? t.split(k).length - 1 : 0, R = [];
    function add(ok, name, tip) { R.push({ ok: ok, name: name, tip: ok ? '' : tip }); }
    add(!!k && x.title.indexOf(k) >= 0, '제목에 핵심 키워드', '제목에 "' + k + '"를 자연스럽게 넣으세요.');
    add(x.title.length >= 12 && x.title.length <= 45, '제목 길이 12~45자', '현재 ' + x.title.length + '자입니다.');
    add(x.meta.length > 30 && x.meta.length <= 160, '메타 설명 160자 이내', '현재 ' + x.meta.length + '자입니다.');
    add(!!k && t.slice(0, 250).indexOf(k) >= 0, '도입부에 핵심 키워드', '첫 문단에 핵심 키워드를 넣으세요.');
    add(n > 0 && n <= Math.max(6, t.length / 180), '키워드 반복이 과하지 않음', n ? '본문에 ' + n + '회 나옵니다. 줄이세요.' : '본문에 핵심 키워드가 없습니다.');
    add(x.h2 >= 5, '소제목으로 나눈 구조', '소제목을 더 나누세요.');
    add(t.length >= 1200, '충분한 길이(1,200자 이상)', '현재 ' + t.length + '자입니다. 분량을 늘리거나 경험을 추가하세요.');
    add(x.list >= 5 && x.table > 0, '목록과 비교표', '목록이나 비교표를 추가하세요.');
    add(x.img > 0 && x.alt, '이미지와 설명 글', '이미지와 대체 설명을 추가하세요.');
    add(x.link >= 2 && x.link <= 6, '출처 링크 2~6개', '현재 ' + x.link + '개입니다.');
    add(/20\d\d년/.test(t), '기준일 표시', '자료 기준일을 적으세요.');
    add(x.disc, '이해관계 표시', '이해관계 문구를 추가하세요.');
    var ex = t.replace(/보장하지\s*않|보장하지는|보장을 하지/g, '').match(/최고의|업계 ?1위|1등|무조건|100% ?(보장|수익)|수익 보장|확실한 수익|반드시 오[르른]/);
    add(!ex, '과장 표현 없음', ex ? '"' + ex[0] + '" 표현을 고치세요.' : '');
    add(!/\[(운영안|확인 필요)\]/.test(t) && !/xxxx/.test(t), '미확정 정보와 자리표시 번호 없음', '전화번호 02-xxxx-xxxxx 등을 실제 정보로 바꾸세요.');
    add(x.exp, '직접 경험 포함', '왼쪽 "직접 겪은 일"에 실제 경험을 적고 다시 만드세요. 없는 경험은 쓰지 않습니다.');
    add(x.final, '작성자 최종 검토', '글을 직접 읽고 고친 뒤 아래 확인란을 선택하세요.');
    return R;
  }
  return { base: base, ai: ai, html: html, figures: figures, review: review, DISC: DISC };
})();
