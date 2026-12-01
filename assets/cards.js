// 카드뉴스 조립. 인스타그램 공개 설명(시청 시간, 도달 대비 좋아요, 도달 대비 공유)과 캡션 검색 안내에 맞춘 구성:
// 표지(검색어+궁금증) → 2번 카드(다시 끌기) → 카드당 한 가지 → 저장용 체크리스트 → 공유 유도·연락처, 해시태그 최대 5개.
window.Cards = (function () {
  var S = Studio;
  function cut(t, n) { return t.length <= n ? t : t.slice(0, n - 1) + '…'; }
  function hook(topic, kw, n, style) {
    var base = S.merge(kw, topic);
    return { num: { title: base, body: '계약 전에 확인할 ' + n + '가지' }, ask: { title: base + ', 확인하셨나요?', body: n + '가지를 차례로 점검하세요' }, check: { title: /체크리스트$/.test(base) ? base : base + ' 체크리스트', body: '저장해 두고 하나씩 확인하세요' } }[style] || { title: base, body: '계약 전에 확인할 ' + n + '가지' };
  }
  // 카드 한 장에 담을 만큼만: 문장 단위로 100자 안팎
  function short(body) { var b = body[0], i = 1; while (i < body.length && (b + body[i]).length < 100) b += '\n' + body[i++]; return b; }
  function tail(checks, f) {
    return [{ kind: 'check', title: '저장해 두고 확인하세요', body: checks.map(function (c) { return '□ ' + c; }).join('\n') },
      { kind: 'end', title: '이 내용이 필요한 분에게 보내 주세요', body: SITE.office + ' ' + SITE.phone + '\n' + f(S.AS_OF + ' 기준 일반 정보입니다. 계약 시점에 다시 확인하세요.') }];
  }
  function q2c(q) { return q.replace(/(은|는|이|가|을|를)? ?(무엇을|무엇|언제|어떻게|얼마|누가|왜).*$/, '').replace(/(에서|할|계약 전에)?\s*$/, '').trim() || q.replace(/\?$/, ''); }
  function caption(topic, kw, pts, f, ask) {
    return f(kw + '에서 확인할 ' + pts.length + '가지를 정리했습니다.') + '\n\n' + pts.map(function (p, i) { return (i + 1) + '. ' + p; }).join('\n') + '\n\n' + ask + '\n' + f('저장해 두면 계약 전에 다시 볼 수 있습니다.') + '\n\n' + S.NOTICE;
  }
  function tags(k, topic, H) { return k.concat(S.tags(topic, H)).map(function (t) { return t.replace(/^#+|\s/g, ''); }).filter(function (t, i, a) { return t && a.indexOf(t) === i; }).slice(0, 5); }
  function fin(d) { d.alts = d.cards.map(function (c, i) { return (i + 1) + '번 카드. ' + c.title + '. ' + c.body.replace(/\n/g, ' ').replace(/□ /g, ''); }); return d; }
  function base(topic, o) {
    var n = Math.max(2, o.count - 4), H = S.find(topic, n); if (!H.length) return null;
    var K = S.splitKeywords(o.keywords, topic, H), kw = K.ok[0] || topic, f = o.tone === 'friendly' ? S.friendly : function (x) { return x; };
    var qs = H.map(function (h) { return h.f.q; }), h = hook(topic, K.ok[0], H.length, o.hook);
    var list = [{ kind: 'cover', title: h.title, body: h.body }, { kind: 'list', title: '이 글에서 확인할 내용', body: qs.slice(0, 5).map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n') }];
    H.forEach(function (x) { list.push({ kind: 'point', title: x.f.q, body: f(o.tone === 'brief' ? x.body[0] : short(x.body)) }); });
    list = list.concat(tail(qs.slice(0, 5).map(function (q) { return cut(q.replace(/\?$/, ''), 30); }), f));
    return fin({ cards: list, caption: caption(topic, kw, qs, f, '여러분은 어느 항목이 가장 궁금한가요? 댓글로 알려 주세요.'), hashtags: tags(K.ok, topic, H), dropped: K.no, kw: kw, source: '기본 생성 (SK부동산 FAQ ' + H.map(function (x) { return 'Q' + x.f.n; }).join(', ') + ')' });
  }
  var T = S.T, SCHEMA = T.obj({ cover: T.obj({ title: T.str, body: T.str }), list: T.arr, points: { type: 'array', items: T.obj({ title: T.str, body: T.str }) }, checklist: T.arr, caption_first: T.str, caption_points: T.arr, question: T.str, hashtags: T.arr });
  var RULE = '\n\n# 인스타그램 카드뉴스 기준\n- 첫 카드: 핵심 키워드와 독자가 넘겨 볼 이유를 24자 이내 제목으로 쓴다. 낚시성 표현은 쓰지 않는다.\n- 2번 카드(list): 글에서 얻을 내용을 3~5개 짧게 쓴다. 첫 장을 지나친 사람도 다시 관심을 갖게 한다.\n- points: 카드 한 장에 한 가지. title 24자 이내, body 90자 이내.\n- checklist: 저장해 두고 쓸 확인 항목 4~5개, 각 26자 이내.\n- caption_first: 검색될 핵심 키워드로 시작하는 한 문장(60자 이내). 해시태그는 주제와 직접 관련된 것만 최대 5개.\n- question: 실제 경험이나 궁금한 점을 묻는 질문 하나. "좋아요/태그/댓글 남기면 추첨" 같은 참여 유도 문구는 쓰지 않는다.\n- 다른 게시물을 베끼지 않는다.';
  async function ai(topic, o, key) {
    var n = Math.max(2, o.count - 4), H = S.find(topic, 5);
    var r = await S.call({ system: S.SYS + RULE, schema: SCHEMA, prompt: '<자료 기준일="' + S.AS_OF + '">\n' + S.refText(topic) + '\n' + S.marketText().join(' ') + '\n</자료>\n<주제>' + topic + '</주제>\n<핵심키워드>' + (o.keywords.join(', ') || topic) + '</핵심키워드>\n말투: ' + ({ friendly: '친근한 해요체', brief: '짧은 합니다체' }[o.tone] || '전문적인 합니다체') + '\npoints ' + n + '장으로 카드뉴스를 작성하세요.' }, key);
    var a = r.data, f = o.tone === 'friendly' ? S.friendly : function (x) { return x; };
    return fin({ cards: [{ kind: 'cover', title: a.cover.title, body: a.cover.body }, { kind: 'list', title: '이 글에서 확인할 내용', body: a.list.slice(0, 5).map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') }].concat(a.points.slice(0, n).map(function (p) { return { kind: 'point', title: p.title, body: p.body }; }), tail(a.checklist.slice(0, 5), f)),
      caption: a.caption_first + '\n\n' + a.caption_points.map(function (p, i) { return (i + 1) + '. ' + p; }).join('\n') + '\n\n' + a.question + '\n\n' + S.NOTICE, hashtags: tags(a.hashtags, topic, []).slice(0, 5), dropped: [], kw: o.keywords[0] || topic, source: 'AI 생성 초안 (' + r.model + '). 사실 확인이 필요합니다.' });
  }
  function review(x) {
    var R = [], first = x.caption.split('\n')[0], c = x.cards; function add(ok, name, tip) { R.push({ ok: ok, name: name, tip: ok ? '' : tip }); }
    add(c[0].title.indexOf(x.kw) >= 0, '표지에 핵심 키워드', '표지 제목에 "' + x.kw + '"를 넣으세요.');
    add(c[0].title.length <= 30, '표지 제목 30자 이내', '현재 ' + c[0].title.length + '자입니다.');
    add(c.length > 1 && c[1].body.split('\n').length >= 2, '2번 카드에 내용 예고', '2번 카드에 볼 내용을 2개 이상 적으세요.');
    add(c.every(function (k) { return k.body.length <= 190; }), '카드당 내용이 짧음', '190자가 넘는 카드를 줄이세요.');
    add(c.some(function (k) { return /저장/.test(k.title); }), '저장해 둘 체크리스트', '저장용 카드를 추가하세요.');
    add(c.some(function (k) { return /보내/.test(k.title); }), '공유할 이유 안내', '마지막 카드에 공유 안내를 넣으세요.');
    add(first.indexOf(x.kw) >= 0 && first.length <= 80, '문구 첫 줄에 핵심 키워드', '첫 줄을 핵심 키워드로 시작하세요.');
    add(x.tags >= 1 && x.tags <= 5, '해시태그 5개 이내', '현재 ' + x.tags + '개입니다.');
    add(!x.over, '글자가 카드 안에 들어감', '글이 넘치는 카드를 줄이세요.');
    add(x.contrast >= 4.5, '글자가 잘 보이는 색상', '글자와 배경의 대비가 낮습니다. "글자색 자동 맞춤"을 누르세요.');
    add(!/xxxx|\[(운영안|확인 필요)\]/.test(c.map(function (k) { return k.title + k.body; }).join(' ') + x.caption) && !/xxxx/.test(SITE.phone), '자리표시 번호 없음', '02-xxxx-xxxxx를 실제 번호로 바꾸세요.');
    return R;
  }
  return { base: base, ai: ai, review: review, fin: fin };
})();
