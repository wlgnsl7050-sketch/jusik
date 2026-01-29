const STORAGE_KEY = "stockstarter_history_v1";
const HISTORY_LIMIT = 30;

const els = {
  quiz: document.getElementById("quiz"),
  qMarket: document.getElementById("qMarket"),
  qVehicle: document.getElementById("qVehicle"),
  qRisk: document.getElementById("qRisk"),
  qHorizon: document.getElementById("qHorizon"),
  qTheme: document.getElementById("qTheme"),
  qGoal: document.getElementById("qGoal"),
  result: document.getElementById("result"),
  resultSummary: document.getElementById("resultSummary"),
  generatedAt: document.getElementById("generatedAt"),
  numbersText: document.getElementById("numbersText"),
  history: document.getElementById("history"),
  historyHint: document.getElementById("historyHint"),
  toast: document.getElementById("toast"),
  btnCopy: document.getElementById("btnCopy"),
  btnSave: document.getElementById("btnSave"),
  btnClear: document.getElementById("btnClear"),
};

/**
 * @typedef {"kr"|"us"|"mix"} Market
 * @typedef {"etf"|"stock"|"mix"} Vehicle
 * @typedef {"conservative"|"balanced"|"aggressive"} Risk
 * @typedef {"long"|"mid"|"short"} Horizon
 * @typedef {"core"|"dividend"|"tech"|"semis"|"battery"|"health"} Theme
 * @typedef {"simple"|"learn"|"income"} Goal
 *
 * @typedef {{market:Market, vehicle:Vehicle, risk:Risk, horizon:Horizon, theme:Theme, goal:Goal}} Quiz
 *
 * @typedef {{
 *   id: string,
 *   name: string,
 *   symbol?: string,
 *   market: "kr"|"us",
 *   kind: "ETF"|"주식",
 *   tags: string[],
 *   risk: "낮음"|"보통"|"높음",
 *   why: string[],
 *   caution: string[]
 * }} Candidate
 */

/** @type {Candidate[]} */
const CANDIDATES = [
  // Core / broad
  {
    id: "us_vti",
    name: "Vanguard Total Stock Market ETF",
    symbol: "VTI",
    market: "us",
    kind: "ETF",
    tags: ["기본/분산", "미국", "시장전체"],
    risk: "보통",
    why: ["미국 주식 시장 전체에 분산", "초보에게 이해/관리 난이도 낮음"],
    caution: ["환율/세금 영향", "주식 비중이 높아 하락장 변동성 존재"],
  },
  {
    id: "us_voo",
    name: "Vanguard S&P 500 ETF",
    symbol: "VOO",
    market: "us",
    kind: "ETF",
    tags: ["기본/분산", "미국", "대형주"],
    risk: "보통",
    why: ["대표 500개 대형주 중심", "장기 적립식에 자주 쓰이는 코어"],
    caution: ["환율/세금 영향", "미국 대형주 편중"],
  },
  {
    id: "kr_k200",
    name: "KODEX 200",
    symbol: "069500",
    market: "kr",
    kind: "ETF",
    tags: ["기본/분산", "국내", "대형주"],
    risk: "보통",
    why: ["국내 대형주(코스피200) 분산", "국내 계좌에서 접근 쉬움"],
    caution: ["국내 시장 편중", "지수 하락 시 함께 하락"],
  },
  {
    id: "kr_k150",
    name: "TIGER 코스피",
    symbol: "292150",
    market: "kr",
    kind: "ETF",
    tags: ["기본/분산", "국내", "시장전체"],
    risk: "보통",
    why: ["국내 시장 전반에 분산", "개별 종목 리스크를 낮추는 방식"],
    caution: ["국내 시장 전체의 변동성은 그대로"],
  },

  // Dividend / value
  {
    id: "us_schd",
    name: "Schwab U.S. Dividend Equity ETF",
    symbol: "SCHD",
    market: "us",
    kind: "ETF",
    tags: ["배당", "미국", "가치"],
    risk: "보통",
    why: ["배당/현금흐름 선호에 맞는 스타일", "상대적으로 안정적 성격"],
    caution: ["환율/세금 영향", "배당도 줄어들 수 있음"],
  },
  {
    id: "kr_div",
    name: "TIGER 배당성장",
    symbol: "439870",
    market: "kr",
    kind: "ETF",
    tags: ["배당", "국내"],
    risk: "보통",
    why: ["배당/가치 성향 초보가 접근하기 쉬운 테마"],
    caution: ["상품 구성 확인 필요", "배당/분배금은 고정이 아님"],
  },

  // Tech / semis / themes
  {
    id: "us_qqq",
    name: "Invesco QQQ Trust",
    symbol: "QQQ",
    market: "us",
    kind: "ETF",
    tags: ["기술/AI", "미국", "성장"],
    risk: "높음",
    why: ["대형 기술주 중심으로 성장 테마 노출", "개별 종목보다 분산"],
    caution: ["성장주 변동성 큼", "금리/경기 민감"],
  },
  {
    id: "us_soxx",
    name: "iShares Semiconductor ETF",
    symbol: "SOXX",
    market: "us",
    kind: "ETF",
    tags: ["반도체", "미국", "테마"],
    risk: "높음",
    why: ["반도체 섹터 분산 투자", "개별 반도체 종목 집중 리스크 완화"],
    caution: ["사이클/경기 민감", "테마 ETF는 하락 폭이 클 수 있음"],
  },
  {
    id: "kr_semis",
    name: "KODEX 반도체",
    symbol: "091160",
    market: "kr",
    kind: "ETF",
    tags: ["반도체", "국내", "테마"],
    risk: "높음",
    why: ["국내 반도체 테마 분산", "단일 종목보다 분산"],
    caution: ["테마 집중(변동성 큼)", "구성 종목/비중 확인 필요"],
  },
  {
    id: "kr_battery",
    name: "TIGER 2차전지테마",
    symbol: "305540",
    market: "kr",
    kind: "ETF",
    tags: ["2차전지", "국내", "테마"],
    risk: "높음",
    why: ["2차전지 테마를 한 번에 노출", "개별주보다 분산"],
    caution: ["테마 변동성 큼", "사이클/정책 변수 큼"],
  },
  {
    id: "us_xlv",
    name: "Health Care Select Sector SPDR Fund",
    symbol: "XLV",
    market: "us",
    kind: "ETF",
    tags: ["헬스케어", "미국", "방어"],
    risk: "보통",
    why: ["경기 방어 성격 섹터 분산", "테마지만 비교적 방어적"],
    caution: ["환율/세금 영향", "정책/규제 변수"],
  },

  // A few well-known single stocks (as examples only)
  {
    id: "us_msft",
    name: "Microsoft",
    symbol: "MSFT",
    market: "us",
    kind: "주식",
    tags: ["기술/AI", "미국", "대형주"],
    risk: "보통",
    why: ["대형 우량주 예시로 자주 거론", "사업 다각화"],
    caution: ["개별주 리스크", "고평가/실적 변수"],
  },
  {
    id: "us_nvda",
    name: "NVIDIA",
    symbol: "NVDA",
    market: "us",
    kind: "주식",
    tags: ["반도체", "기술/AI", "미국"],
    risk: "높음",
    why: ["AI/반도체 사이클 대표 예시", "성장 테마 학습에 도움"],
    caution: ["변동성 큼", "실적/경쟁/규제 변수"],
  },
  {
    id: "kr_samsung",
    name: "삼성전자",
    symbol: "005930",
    market: "kr",
    kind: "주식",
    tags: ["반도체", "국내", "대형주"],
    risk: "보통",
    why: ["국내 대표 대형주 예시", "초보가 정보 접근 쉬움"],
    caution: ["개별주 리스크", "반도체 사이클 영향"],
  },
  {
    id: "kr_sk",
    name: "SK하이닉스",
    symbol: "000660",
    market: "kr",
    kind: "주식",
    tags: ["반도체", "국내"],
    risk: "높음",
    why: ["반도체 사이클 대표 예시", "테마 이해에 도움"],
    caution: ["변동성 큼", "사이클/수급 영향"],
  },
];

function nowLabel() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

/** @param {Candidate["risk"]} risk */
function riskClass(risk) {
  if (risk === "낮음") return "riskLow";
  if (risk === "보통") return "riskMid";
  return "riskHigh";
}

/** @param {Quiz} q */
function summarizeQuiz(q) {
  const m = q.market === "kr" ? "국내" : q.market === "us" ? "미국" : "국내+미국";
  const v =
    q.vehicle === "etf" ? "ETF 위주" : q.vehicle === "stock" ? "개별주 위주" : "혼합";
  const r =
    q.risk === "conservative"
      ? "보수적"
      : q.risk === "balanced"
        ? "중립"
        : "공격적";
  const h = q.horizon === "long" ? "장기" : q.horizon === "mid" ? "중기" : "단기";
  const t =
    q.theme === "core"
      ? "기본/분산"
      : q.theme === "dividend"
        ? "배당"
        : q.theme === "tech"
          ? "기술/AI"
          : q.theme === "semis"
            ? "반도체"
            : q.theme === "battery"
              ? "2차전지"
              : "헬스케어";
  return `${m} · ${v} · ${r} · ${h} · ${t}`;
}

/** @param {Quiz} q */
function candidateScore(q, c) {
  let score = 0;

  // Market match
  if (q.market === "mix") score += 2;
  else if (q.market === c.market) score += 4;
  else score -= 6;

  // Vehicle match
  if (q.vehicle === "mix") score += 2;
  else if (q.vehicle === "etf" && c.kind === "ETF") score += 5;
  else if (q.vehicle === "stock" && c.kind === "주식") score += 5;
  else score -= 3;

  // Risk tolerance
  const riskLevel = c.risk === "낮음" ? 0 : c.risk === "보통" ? 1 : 2;
  const riskWant = q.risk === "conservative" ? 0 : q.risk === "balanced" ? 1 : 2;
  score += 5 - Math.min(5, Math.abs(riskLevel - riskWant) * 3);

  // Theme
  if (q.theme === "core") {
    if (c.tags.some((x) => x.includes("기본/분산") || x.includes("시장"))) score += 4;
  } else if (q.theme === "dividend") {
    if (c.tags.some((x) => x.includes("배당") || x.includes("가치"))) score += 6;
  } else if (q.theme === "tech") {
    if (c.tags.some((x) => x.includes("기술") || x.includes("AI"))) score += 6;
  } else if (q.theme === "semis") {
    if (c.tags.some((x) => x.includes("반도체"))) score += 6;
  } else if (q.theme === "battery") {
    if (c.tags.some((x) => x.includes("2차전지"))) score += 6;
  } else if (q.theme === "health") {
    if (c.tags.some((x) => x.includes("헬스케어") || x.includes("방어"))) score += 6;
  }

  // Horizon preference (short term: bias away from high volatility)
  if (q.horizon === "short") {
    if (c.risk === "높음") score -= 4;
    if (c.kind === "주식") score -= 2;
  } else if (q.horizon === "long") {
    if (c.kind === "ETF") score += 1;
  }

  // Goal
  if (q.goal === "income") {
    if (c.tags.some((x) => x.includes("배당") || x.includes("가치"))) score += 4;
  }
  if (q.goal === "simple") {
    if (c.kind === "ETF") score += 2;
  }
  if (q.goal === "learn") {
    if (c.kind === "주식") score += 2;
  }

  // Soft preference: avoid over-concentrated theme ETFs for conservative users
  if (q.risk === "conservative" && c.tags.includes("테마")) score -= 3;

  return score;
}

/** @param {Quiz} q */
function recommend(q) {
  const scored = CANDIDATES.map((c) => ({ c, s: candidateScore(q, c) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 6)
    .map((x) => x.c);

  // If user asked ETF but top list contains too many stocks, nudge to ETF-only
  if (q.vehicle === "etf") {
    const etfs = scored.filter((x) => x.kind === "ETF");
    if (etfs.length >= 4) return etfs.slice(0, 5);
    return [
      ...etfs,
      ...CANDIDATES.filter((x) => x.kind === "ETF").filter((x) => !etfs.includes(x)).slice(0, 5 - etfs.length),
    ].slice(0, 5);
  }

  return scored.slice(0, 5);
}

/** @param {Candidate[]} items */
function formatCopy(items) {
  return items
    .map((x, i) => {
      const sym = x.symbol ? ` (${x.symbol})` : "";
      return `${i + 1}. ${x.name}${sym} - ${x.kind} / ${x.market.toUpperCase()} / 리스크:${x.risk}`;
    })
    .join("\n");
}

/** @param {Candidate[]} items */
function renderResult(items, q, at) {
  els.result.innerHTML = "";

  if (!items || items.length === 0) {
    els.resultSummary.textContent = "조건에 맞는 후보를 찾지 못했어요.";
    els.generatedAt.textContent = at;
    els.numbersText.textContent = "-";
    return;
  }

  els.resultSummary.textContent = summarizeQuiz(q);
  els.generatedAt.textContent = at;
  els.numbersText.textContent = formatCopy(items);

  for (const item of items) {
    const wrap = document.createElement("div");
    wrap.className = "recItem";

    const top = document.createElement("div");
    top.className = "recTop";

    const left = document.createElement("div");

    const name = document.createElement("div");
    name.className = "recName";
    name.textContent = item.symbol ? `${item.name} (${item.symbol})` : item.name;

    const sub = document.createElement("div");
    sub.className = "recSub";
    sub.textContent = `${item.kind} · ${item.market === "kr" ? "국내" : "미국"} · 태그: ${item.tags.join(", ")}`;

    left.appendChild(name);
    left.appendChild(sub);

    const badges = document.createElement("div");
    badges.className = "badges";

    const bRisk = document.createElement("span");
    bRisk.className = `badge ${riskClass(item.risk)}`;
    bRisk.textContent = `리스크 ${item.risk}`;

    const bKind = document.createElement("span");
    bKind.className = "badge";
    bKind.textContent = item.kind;

    const bMarket = document.createElement("span");
    bMarket.className = "badge";
    bMarket.textContent = item.market.toUpperCase();

    badges.appendChild(bRisk);
    badges.appendChild(bKind);
    badges.appendChild(bMarket);

    top.appendChild(left);
    top.appendChild(badges);

    const why = document.createElement("p");
    why.className = "recWhy";
    why.textContent = `이유: ${item.why.join(" · ")}`;

    const caution = document.createElement("p");
    caution.className = "recWhy";
    caution.textContent = `주의: ${item.caution.join(" · ")}`;

    wrap.appendChild(top);
    wrap.appendChild(why);
    wrap.appendChild(caution);

    els.result.appendChild(wrap);
  }
}

/** @returns {{q:Quiz, items:Candidate[], at:string}[]} */
function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x.at === "string" && x.q && Array.isArray(x.items))
      .map((x) => ({
        q: x.q,
        items: x.items,
        at: x.at,
      }))
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

/** @param {{q:Quiz, items:Candidate[], at:string}[]} items */
function saveHistory(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)));
}

function renderHistory() {
  const items = loadHistory();
  els.history.innerHTML = "";

  if (items.length === 0) {
    els.historyHint.style.display = "block";
    return;
  }

  els.historyHint.style.display = "none";
  for (const item of items) {
    const li = document.createElement("li");
    li.className = "historyItem";

    const left = document.createElement("div");
    left.className = "historyLeft";

    const nums = document.createElement("div");
    nums.className = "historyNums mono";
    nums.textContent = formatCopy(item.items);

    const time = document.createElement("div");
    time.className = "historyTime";
    time.textContent = `${item.at} · ${summarizeQuiz(item.q)}`;

    left.appendChild(nums);
    left.appendChild(time);

    const right = document.createElement("div");
    right.className = "actions";

    const btnUse = document.createElement("button");
    btnUse.className = "btn";
    btnUse.type = "button";
    btnUse.textContent = "적용";
    btnUse.addEventListener("click", () => {
      current = { q: item.q, items: item.items, at: item.at };
      renderResult(current.items, current.q, current.at);
      toast("히스토리의 추천을 적용했어요.");
    });

    const btnCopy = document.createElement("button");
    btnCopy.className = "btn";
    btnCopy.type = "button";
    btnCopy.textContent = "복사";
    btnCopy.addEventListener("click", async () => {
      await copyText(formatCopy(item.items));
    });

    right.appendChild(btnUse);
    right.appendChild(btnCopy);

    li.appendChild(left);
    li.appendChild(right);
    els.history.appendChild(li);
  }
}

let toastTimer = null;
/** @param {string} msg */
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 1600);
}

/** @param {string} text */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("복사했어요.");
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      toast("복사했어요.");
    } catch {
      toast("복사에 실패했어요. 텍스트를 직접 선택해 복사해 주세요.");
    }
  }
}

/** @returns {Quiz} */
function readQuiz() {
  return {
    market: /** @type {Market} */ (els.qMarket.value),
    vehicle: /** @type {Vehicle} */ (els.qVehicle.value),
    risk: /** @type {Risk} */ (els.qRisk.value),
    horizon: /** @type {Horizon} */ (els.qHorizon.value),
    theme: /** @type {Theme} */ (els.qTheme.value),
    goal: /** @type {Goal} */ (els.qGoal.value),
  };
}

/** @type {{q:Quiz, items:Candidate[], at:string}} */
let current = {
  q: readQuiz(),
  items: [],
  at: nowLabel(),
};

function onRecommend(e) {
  e.preventDefault();
  const q = readQuiz();
  const items = recommend(q);
  const at = nowLabel();
  current = { q, items, at };
  renderResult(items, q, at);
}

function onCopy() {
  if (!current.items || current.items.length === 0) {
    toast("먼저 추천을 받아 주세요.");
    return;
  }
  return copyText(formatCopy(current.items));
}

function onSave() {
  if (!current.items || current.items.length === 0) {
    toast("저장할 추천이 없어요. 먼저 추천을 받아 주세요.");
    return;
  }

  const items = loadHistory();
  const signature = JSON.stringify({
    q: current.q,
    items: current.items.map((x) => x.id),
  });
  const exists = items.some(
    (x) =>
      JSON.stringify({ q: x.q, items: x.items.map((y) => y.id) }) === signature,
  );

  const next = [
    current,
    ...items.filter(
      (x) =>
        JSON.stringify({ q: x.q, items: x.items.map((y) => y.id) }) !== signature,
    ),
  ];

  saveHistory(next);
  renderHistory();
  toast(exists ? "이미 저장된 추천이라 맨 위로 올렸어요." : "저장했어요.");
}

function onClear() {
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
  toast("히스토리를 삭제했어요.");
}

els.quiz.addEventListener("submit", onRecommend);
els.btnCopy.addEventListener("click", onCopy);
els.btnSave.addEventListener("click", onSave);
els.btnClear.addEventListener("click", onClear);

renderResult([], readQuiz(), "-");
renderHistory();

