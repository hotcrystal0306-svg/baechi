// 판정 엔진 — 브라우저와 Node(백테스트) 양쪽에서 같은 코드를 쓴다.
// 학생 성적은 이 함수들 안에서만 계산되고 어디로도 전송되지 않는다.
(function (root) {
  'use strict';

  // 9등급 누적비율(%) 경계: 1등급 상위 4%, 2등급 11% ...
  const CUM9 = [0, 4, 11, 23, 40, 60, 77, 89, 96, 100];
  // 5등급(2028 개편) 누적비율 경계: 1등급 10%, 2등급 34%, 3등급 66%, 4등급 90%
  const CUM5 = [0, 10, 34, 66, 90, 100];

  // 평균등급 g(예: 1.6)를 백분위로: 등급 k는 그 등급 구간의 가운데(중앙)로 보고 선형보간
  function centers(cum) { const c = []; for (let k = 1; k < cum.length; k++) c.push((cum[k - 1] + cum[k]) / 2); return c; }
  const C9 = centers(CUM9), C5 = centers(CUM5);
  function gradeToPct(g, C) {
    const n = C.length;
    if (g <= 1) return C[0];
    if (g >= n) return C[n - 1];
    const k = Math.floor(g), fr = g - k;
    return C[k - 1] + (C[k] - C[k - 1]) * fr;
  }
  function pctToGrade(p, C) {
    const n = C.length;
    if (p <= C[0]) return 1;
    if (p >= C[n - 1]) return n;
    for (let k = 1; k < n; k++) if (p <= C[k]) return k + (p - C[k - 1]) / (C[k] - C[k - 1]);
    return n;
  }
  // 5등급 평균 → 9등급 환산: 모의실험표
  // 한 학생의 과목 성적은 서로 강하게 얽혀 있다(과목 간 상관 0.8 가정, 20과목). 학생 15만 명을 만들어
  // 같은 성적을 5등급제(10·34·66·90%)와 9등급제(4·11·23·40·60·77·89·96%)로 각각 매긴 뒤,
  // 5등급 평균이 같은 학생들의 9등급 평균 중앙값과 25~75% 범위를 표로 만들었다.
  const CONV = [[1.0, 1.1, 1.05, 1.2], [1.05, 1.35, 1.25, 1.45], [1.1, 1.55, 1.4, 1.65], [1.15, 1.65, 1.55, 1.75], [1.2, 1.8, 1.7, 1.9], [1.25, 1.9, 1.8, 2.0], [1.3, 2.0, 1.9, 2.1], [1.35, 2.1, 2.0, 2.2], [1.4, 2.2, 2.1, 2.3], [1.45, 2.3, 2.2, 2.4], [1.5, 2.4, 2.3, 2.45], [1.55, 2.5, 2.4, 2.55], [1.6, 2.55, 2.5, 2.65], [1.65, 2.65, 2.6, 2.75], [1.7, 2.75, 2.65, 2.85], [1.75, 2.85, 2.75, 2.9], [1.8, 2.95, 2.85, 3.0], [1.85, 3.0, 2.95, 3.1], [1.9, 3.1, 3.0, 3.2], [1.95, 3.2, 3.1, 3.3], [2.0, 3.3, 3.2, 3.4], [2.05, 3.35, 3.3, 3.45], [2.1, 3.45, 3.35, 3.55], [2.15, 3.55, 3.45, 3.65], [2.2, 3.65, 3.55, 3.75], [2.25, 3.75, 3.65, 3.8], [2.3, 3.8, 3.7, 3.9], [2.35, 3.9, 3.8, 4.0], [2.4, 4.0, 3.9, 4.05], [2.45, 4.05, 4.0, 4.15], [2.5, 4.15, 4.05, 4.25], [2.55, 4.25, 4.15, 4.35], [2.6, 4.35, 4.25, 4.4], [2.65, 4.4, 4.3, 4.5], [2.7, 4.5, 4.4, 4.6], [2.75, 4.6, 4.5, 4.65], [2.8, 4.65, 4.6, 4.75], [2.85, 4.75, 4.65, 4.85], [2.9, 4.85, 4.75, 4.9], [2.95, 4.9, 4.85, 5.0], [3.0, 5.0, 4.9, 5.1], [3.05, 5.1, 5.0, 5.15], [3.1, 5.15, 5.1, 5.25], [3.15, 5.25, 5.15, 5.35], [3.2, 5.35, 5.25, 5.4], [3.25, 5.4, 5.35, 5.5], [3.3, 5.5, 5.4, 5.6], [3.35, 5.6, 5.5, 5.65], [3.4, 5.65, 5.6, 5.75], [3.45, 5.75, 5.65, 5.85], [3.5, 5.85, 5.75, 5.95], [3.55, 5.9, 5.85, 6.0], [3.6, 6.0, 5.9, 6.1], [3.65, 6.1, 6.0, 6.2], [3.7, 6.2, 6.1, 6.3], [3.75, 6.25, 6.2, 6.35], [3.8, 6.35, 6.25, 6.45], [3.85, 6.45, 6.35, 6.55], [3.9, 6.55, 6.45, 6.6], [3.95, 6.65, 6.55, 6.7], [4.0, 6.7, 6.6, 6.8], [4.05, 6.8, 6.7, 6.9], [4.1, 6.9, 6.8, 6.95], [4.15, 7.0, 6.9, 7.1], [4.2, 7.05, 7.0, 7.15], [4.25, 7.15, 7.05, 7.25], [4.3, 7.25, 7.15, 7.35], [4.35, 7.35, 7.25, 7.4], [4.4, 7.45, 7.35, 7.5], [4.45, 7.5, 7.45, 7.6], [4.5, 7.6, 7.55, 7.7], [4.55, 7.7, 7.6, 7.8], [4.6, 7.8, 7.7, 7.9], [4.65, 7.9, 7.8, 8.0], [4.7, 8.0, 7.9, 8.1], [4.75, 8.1, 8.0, 8.2], [4.8, 8.2, 8.1, 8.3], [4.85, 8.35, 8.25, 8.45], [4.9, 8.5, 8.4, 8.6], [4.95, 8.65, 8.55, 8.75], [5.0, 8.9, 8.8, 8.95]];
  function interp(g, col) {
    const T = CONV;
    if (g <= T[0][0]) return T[0][col];
    if (g >= T[T.length - 1][0]) return T[T.length - 1][col];
    for (let i = 1; i < T.length; i++) if (g <= T[i][0]) { const f = (g - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][col] + (T[i][col] - T[i - 1][col]) * f; }
  }
  function g5to9(g5) {
    return { pct: gradeToPct(g5, C5), g9: interp(g5, 1), lo: interp(g5, 2), hi: interp(g5, 3) };
  }

  // 판정 폭 σ = √((sdK·학과 자체 변동)² + (base² + (qK/√모집인원)²)·L²) + metricPenalty·(70%컷 아닌 지표 비율), L = exp(level·(합격선−3))
  // 2024→2025, 2024·2025→2026 예측 두 번의 우도를 최대로 하는 값(scripts/fit_susi.py)
  const PARAMS = {
    weights: { 2026: 0.5, 2025: 0.3, 2024: 0.2 },
    base: { 교과: 0.25, 종합: 0.3 },
    oneYear: { 교과: 1.5, 종합: 1.5 },
    sdK: { 교과: 0.4, 종합: 0.6 },
    qK: { 교과: 0.7, 종합: 0.7 },
    metricPenalty: { 교과: 0.35, 종합: 0.2 },
    level: { 교과: 0.25, 종합: 0.15 },   // 합격선 등급이 낮을수록(하위권) 흔들림이 큼: exp(level·(등급−3))
    minSigma: 0.05,
  };
  const pick = (v, t) => (typeof v === 'object' ? (v[t] ?? 0) : v);

  // series: {y: {2026: {ref, m, q}, ...}}; years: 사용할 학년도(백테스트용으로 제한 가능)
  function estimate(series, type, years, P) {
    P = P || PARAMS;
    const ys = (years || Object.keys(series.y)).filter(y => series.y[y] && series.y[y].ref != null);
    if (!ys.length) return null;
    let W = 0, m = 0;
    ys.forEach(y => { const w = P.weights[y] || 0.1; W += w; m += w * series.y[y].ref; });
    m /= W;
    let v = 0;
    ys.forEach(y => { const w = P.weights[y] || 0.1; v += w * (series.y[y].ref - m) ** 2; });
    const sd = ys.length > 1 ? Math.sqrt(v / W * ys.length / (ys.length - 1)) : 0;
    let base = pick(P.base, type) || 0.28;
    if (ys.length === 1) base *= pick(P.oneYear, type) || 1.5;
    const qs = ys.map(y => series.y[y].q).filter(q => q > 0);
    const qn = qs.length ? Math.min(...qs) : 5;
    const qt = (pick(P.qK, type) || 0) / Math.sqrt(qn);
    const proxy = ys.filter(y => series.y[y].m !== 'cut70').length / ys.length;
    const sk = pick(P.sdK, type) ?? 1;
    const L = Math.exp((pick(P.level, type) || 0) * (Math.min(7, Math.max(1, m)) - 3));
    const sigma = Math.max(P.minSigma, Math.sqrt(sk * sk * sd * sd + (base * base + qt * qt) * L * L) + pick(P.metricPenalty, type) * proxy);
    return { center: m, sigma, years: ys.sort(), proxy };
  }

  const BANDS = [
    { z: -1, label: '안정', desc: '최근 합격선보다 확실히 앞섬' },
    { z: 0, label: '적정', desc: '합격선 안쪽' },
    { z: 1, label: '소신', desc: '합격선 근처, 해에 따라 갈림' },
    { z: 2, label: '상향', desc: '합격선보다 뒤처짐' },
    { z: Infinity, label: '위험', desc: '최근 3년 기준으로 어려움' },
  ];
  function judge(student9, est) {
    if (!est) return null;
    const z = (student9 - est.center) / est.sigma; // 등급은 낮을수록 좋음 → z<0 이면 학생이 앞섬
    const band = BANDS.find(b => z <= b.z);
    return { z, band: band.label, desc: band.desc };
  }

  // ---- 정시(수능): 최종등록자 70%컷 국·수·탐 평균 백분위 (높을수록 좋음)
  // 기본 흔들림은 2024→2025→2026 실제 변동에서 잼: 90점대 ±2.5, 80점대 ±3.0, 70점대 ±3.8, 그 아래 ±5 안팎
  const JPARAMS = { weights: { 2026: 0.5, 2025: 0.3, 2024: 0.2 }, oneYear: 1.3, minSigma: 2.0, sdK: 0.5 };
  function jBase(c) { return Math.min(9, Math.max(2.0, 2.3 + (90 - c) * 0.1)); }   // 2025·2026 결과 예측 우도 최대화로 맞춤
  function estimateJ(series, years, P, f) {
    P = P || JPARAMS; f = f || 'avg';
    const ys = (years || Object.keys(series.y)).filter(y => series.y[y] && series.y[y][f] != null);
    if (!ys.length) return null;
    let W = 0, m = 0;
    ys.forEach(y => { const w = P.weights[y] || 0.1; W += w; m += w * series.y[y][f]; });
    m /= W;
    let v = 0;
    ys.forEach(y => { const w = P.weights[y] || 0.1; v += w * (series.y[y][f] - m) ** 2; });
    const sd = ys.length > 1 ? Math.sqrt(v / W * ys.length / (ys.length - 1)) : 0;
    let base = jBase(m);
    if (ys.length === 1) base *= P.oneYear;
    return { center: m, sigma: Math.max(P.minSigma, Math.sqrt((P.sdK ?? 1) ** 2 * sd * sd + base * base)), years: ys.sort(), proxy: 0 };
  }

  const api = { g5to9, gradeToPct, pctToGrade, C5, C9, PARAMS, estimate, judge, BANDS, JPARAMS, estimateJ };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
