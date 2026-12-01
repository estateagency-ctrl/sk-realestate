// 추천매물 4건. 실제 매물로 바꾼 뒤 sample: false로 변경하세요.
// 공적 장부 확인을 마친 매물은 verified: true를 추가하세요.
// 가격은 범위가 아닌 하나의 금액으로 입력합니다(만 원 단위 표기).
window.LISTINGS = [
  { sample: true, type: "원투룸", deal: "월세", price: "1,000 / 60", unit: "만 원", title: "봉천동 분리형 원룸", loc: "관악구 봉천동",
    area: "전용 23㎡", floor: "3층 / 총 5층", rooms: "방 1 · 욕실 1", dir: "남향(거실 기준)", move: "2027년 1월 10일", approved: "2016년 5월 20일", park: "총 4대", fee: "월 7만 원", memo: "관리비 포함: 수도, 인터넷" },
  { sample: true, type: "오피스텔", deal: "전세", price: "2억 1,000", unit: "만 원", title: "신림동 오피스텔", loc: "관악구 신림동",
    area: "전용 26㎡", floor: "9층 / 총 15층", rooms: "방 1 · 욕실 1", dir: "동향(거실 기준)", move: "2027년 2월 1일", approved: "2019년 8월 14일", park: "총 62대", fee: "월 11만 원", memo: "주거용, 전입신고 가능 여부 확인 대상" },
  { sample: true, type: "상가", deal: "월세", price: "3,000 / 200", unit: "만 원", title: "행운동 1층 근린생활시설", loc: "관악구 봉천동",
    area: "전용 42㎡", floor: "1층 / 총 4층", rooms: "방 없음 · 욕실 1", dir: "남서향(주 출입구 기준)", move: "2027년 1월 20일", approved: "2008년 3월 11일", park: "총 2대", fee: "월 8만 원", memo: "업종 제한과 배수 설비 확인 대상" },
  { sample: true, type: "아파트", deal: "매매", price: "8억 4,000", unit: "만 원", title: "봉천동 아파트 59㎡", loc: "관악구 봉천동",
    area: "전용 59㎡", floor: "12층 / 총 20층", rooms: "방 3 · 욕실 2", dir: "남동향(거실 기준)", move: "2027년 3월 15일", approved: "2004년 8월 30일", park: "총 1,100대", fee: "월 18만 원", memo: "토지거래허가 대상 여부 확인 필요" }
];
