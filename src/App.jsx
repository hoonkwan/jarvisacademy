import { useState, useEffect, useCallback, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from "recharts";

// ─── STORAGE HELPERS (localStorage) ─────────────────────────
const store = {
  async get(key) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
  },
  async set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { console.error("Storage error:", e); }
  },
  async delete(key) {
    try { localStorage.removeItem(key); } catch {}
  }
};

// ─── CONSTANTS ──────────────────────────────────────────────
const TABS = [
  { id: "log", label: "기록", icon: "◉" },
  { id: "sales", label: "매출분석", icon: "◈" },
  { id: "risk", label: "위험요인", icon: "⚠" },
  { id: "finance", label: "자금분석", icon: "◆" },
  { id: "direction", label: "방향설정", icon: "◎" },
];

const RISK_CATEGORIES = {
  instructor: ["퇴직 위험", "수업 품질 저하", "학부모 민원", "번아웃", "이직 징후", "기타"],
  student: ["학습 부진", "출석률 저조", "수강 중단 위험", "학부모 불만", "학생 간 갈등", "기타"],
};

const MONTHS = ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];

// ─── MAIN APP ───────────────────────────────────────────────
export default function JarvisApp() {
  const [tab, setTab] = useState("log");
  const [loading, setLoading] = useState(true);
  const [bootAnim, setBootAnim] = useState(true);

  // Data states
  const [logs, setLogs] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [risks, setRisks] = useState([]);
  const [finance, setFinance] = useState({ investment: 0, instructorCost: 0, rent: 0, utilities: 0, marketing: 0, otherCost: 0, monthlyRevenue: 0, notes: "" });
  const [directions, setDirections] = useState([]);

  // Load all data
  useEffect(() => {
    (async () => {
      const [l, s, r, f, d] = await Promise.all([
        store.get("jarvis-logs"),
        store.get("jarvis-sales"),
        store.get("jarvis-risks"),
        store.get("jarvis-finance"),
        store.get("jarvis-directions"),
      ]);
      if (l) setLogs(l);
      if (s) setSalesData(s);
      if (r) setRisks(r);
      if (f) setFinance(f);
      if (d) setDirections(d);
      setLoading(false);
      setTimeout(() => setBootAnim(false), 2200);
    })();
  }, []);

  // Save helpers
  const saveLogs = (v) => { setLogs(v); store.set("jarvis-logs", v); };
  const saveSales = (v) => { setSalesData(v); store.set("jarvis-sales", v); };
  const saveRisks = (v) => { setRisks(v); store.set("jarvis-risks", v); };
  const saveFinance = (v) => { setFinance(v); store.set("jarvis-finance", v); };
  const saveDirections = (v) => { setDirections(v); store.set("jarvis-directions", v); };

  if (bootAnim) return <BootScreen />;

  return (
    <div style={styles.container}>
      <div style={styles.scanline} />
      <Header />
      <nav style={styles.nav}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              ...styles.navBtn,
              ...(tab === t.id ? styles.navBtnActive : {}),
            }}
          >
            <span style={styles.navIcon}>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      <main style={styles.main}>
        {tab === "log" && <LogPanel logs={logs} saveLogs={saveLogs} />}
        {tab === "sales" && <SalesPanel data={salesData} save={saveSales} />}
        {tab === "risk" && <RiskPanel risks={risks} save={saveRisks} logs={logs} />}
        {tab === "finance" && <FinancePanel finance={finance} save={saveFinance} salesData={salesData} />}
        {tab === "direction" && <DirectionPanel directions={directions} save={saveDirections} logs={logs} risks={risks} finance={finance} salesData={salesData} />}
      </main>
      <footer style={styles.footer}>
        <span style={styles.footerDot} />
        JARVIS ACADEMY v1.0 — 전체 기록: {logs.length}건 | 위험요인: {risks.length}건
      </footer>
    </div>
  );
}

// ─── BOOT SCREEN ────────────────────────────────────────────
function BootScreen() {
  const [line, setLine] = useState(0);
  const lines = [
    "JARVIS ACADEMY SYSTEM v1.0",
    "시스템 초기화 중...",
    "데이터베이스 연결 완료",
    "매출 분석 모듈 로드",
    "위험 감지 모듈 로드",
    "자금 분석 엔진 활성화",
    "방향 설정 AI 준비 완료",
    "모든 시스템 정상 가동",
  ];
  useEffect(() => {
    const iv = setInterval(() => setLine(p => p < lines.length ? p + 1 : p), 250);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ ...styles.container, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ maxWidth: 500, width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div style={{ fontSize: 48, color: "#00e5ff", fontFamily: "'Orbitron', sans-serif", letterSpacing: 8, animation: "pulse 1.5s infinite" }}>JARVIS</div>
          <div style={{ fontSize: 13, color: "#4dd0e1", letterSpacing: 6, marginTop: 8 }}>ACADEMY MANAGEMENT SYSTEM</div>
        </div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 13, color: "#4dd0e1" }}>
          {lines.slice(0, line).map((l, i) => (
            <div key={i} style={{ marginBottom: 6, opacity: i === line - 1 ? 1 : 0.6, display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ color: i < line - 1 ? "#00e676" : "#00e5ff" }}>{i < line - 1 ? "✓" : "▸"}</span>
              {l}
            </div>
          ))}
          {line < lines.length && <span style={{ animation: "blink 0.5s infinite" }}>█</span>}
        </div>
        <div style={{ marginTop: 30, height: 2, background: "#1a3a4a", borderRadius: 1, overflow: "hidden" }}>
          <div style={{ height: "100%", background: "linear-gradient(90deg, #00e5ff, #00e676)", width: `${(line / lines.length) * 100}%`, transition: "width 0.3s", borderRadius: 1 }} />
        </div>
      </div>
    </div>
  );
}

// ─── HEADER ─────────────────────────────────────────────────
function Header() {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const iv = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(iv); }, []);
  return (
    <header style={styles.header}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={styles.logo}>J</div>
        <div>
          <div style={styles.title}>JARVIS</div>
          <div style={styles.subtitle}>학원 관리 시스템</div>
        </div>
      </div>
      <div style={styles.clock}>
        <div style={styles.clockTime}>{time.toLocaleTimeString("ko-KR")}</div>
        <div style={styles.clockDate}>{time.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}</div>
      </div>
    </header>
  );
}

// ─── 1. LOG PANEL ───────────────────────────────────────────
function LogPanel({ logs, saveLogs }) {
  const [input, setInput] = useState("");
  const [category, setCategory] = useState("일반");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("전체");
  const cats = ["일반", "매출", "강사", "학생", "재무", "아이디어", "문제"];

  const addLog = () => {
    if (!input.trim()) return;
    const newLog = { id: Date.now(), text: input.trim(), category, date: new Date().toISOString(), pinned: false };
    saveLogs([newLog, ...logs]);
    setInput("");
  };

  const deleteLog = (id) => saveLogs(logs.filter(l => l.id !== id));
  const togglePin = (id) => saveLogs(logs.map(l => l.id === id ? { ...l, pinned: !l.pinned } : l));

  const filtered = logs
    .filter(l => filterCat === "전체" || l.category === filterCat)
    .filter(l => !search || l.text.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const catCounts = {};
  logs.forEach(l => { catCounts[l.category] = (catCounts[l.category] || 0) + 1; });

  return (
    <div>
      <SectionTitle icon="◉" title="기록 입력" sub="학원 운영에 관한 모든 내용을 기록하세요" />
      
      {/* Stats */}
      <div style={styles.statsRow}>
        <StatCard label="전체 기록" value={logs.length} color="#00e5ff" />
        <StatCard label="이번 달" value={logs.filter(l => new Date(l.date).getMonth() === new Date().getMonth()).length} color="#00e676" />
        <StatCard label="고정됨" value={logs.filter(l => l.pinned).length} color="#ffab40" />
      </div>

      {/* Input Area */}
      <div style={styles.card}>
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          {cats.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              style={{ ...styles.tag, background: category === c ? "#00e5ff" : "#1a2a35", color: category === c ? "#0a1520" : "#8eacbb" }}>
              {c}
            </button>
          ))}
        </div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); addLog(); } }}
          placeholder="여기에 입력하세요... (Enter로 저장, Shift+Enter로 줄바꿈)"
          style={styles.textarea}
          rows={3}
        />
        <button onClick={addLog} style={styles.primaryBtn}>
          ◉ 기록 저장
        </button>
      </div>

      {/* Category chart */}
      {Object.keys(catCounts).length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>카테고리별 기록 분포</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={Object.entries(catCounts).map(([name, value]) => ({ name, value }))} cx="50%" cy="50%" outerRadius={70} innerRadius={40} dataKey="value" label={({ name, value }) => `${name}(${value})`}>
                  {Object.keys(catCounts).map((_, i) => (
                    <Cell key={i} fill={["#00e5ff","#00e676","#ffab40","#ff5252","#7c4dff","#ff6e40","#64ffda"][i % 7]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div style={{ ...styles.card, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 기록 검색..." style={{ ...styles.input, flex: 1, minWidth: 150 }} />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={styles.select}>
          <option value="전체">전체</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Log List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.length === 0 && <div style={styles.empty}>기록이 없습니다. 위에서 첫 기록을 입력해보세요!</div>}
        {filtered.map(l => (
          <div key={l.id} style={{ ...styles.logItem, borderLeft: l.pinned ? "3px solid #ffab40" : "3px solid #1a3a4a" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <div style={{ flex: 1 }}>
                <span style={styles.logTag}>{l.category}</span>
                <span style={styles.logDate}>{new Date(l.date).toLocaleString("ko-KR")}</span>
                <p style={styles.logText}>{l.text}</p>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button onClick={() => togglePin(l.id)} style={styles.iconBtn} title={l.pinned ? "고정 해제" : "고정"}>
                  {l.pinned ? "📌" : "📍"}
                </button>
                <button onClick={() => deleteLog(l.id)} style={styles.iconBtn} title="삭제">🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 2. SALES PANEL ─────────────────────────────────────────
function SalesPanel({ data, save }) {
  const [month, setMonth] = useState(MONTHS[new Date().getMonth()]);
  const [revenue, setRevenue] = useState("");
  const [students, setStudents] = useState("");
  const [newStudents, setNewStudents] = useState("");
  const [leavingStudents, setLeavingStudents] = useState("");

  const addData = () => {
    if (!revenue) return;
    const existing = data.filter(d => d.month !== month);
    const entry = { month, revenue: Number(revenue), students: Number(students) || 0, newStudents: Number(newStudents) || 0, leavingStudents: Number(leavingStudents) || 0, date: new Date().toISOString() };
    const updated = [...existing, entry].sort((a, b) => MONTHS.indexOf(a.month) - MONTHS.indexOf(b.month));
    save(updated);
    setRevenue(""); setStudents(""); setNewStudents(""); setLeavingStudents("");
  };

  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
  const avgRevenue = data.length ? Math.round(totalRevenue / data.length) : 0;
  const trend = data.length >= 2 ? data[data.length - 1].revenue - data[data.length - 2].revenue : 0;
  const totalStudents = data.length ? data[data.length - 1]?.students || 0 : 0;
  const avgPerStudent = totalStudents > 0 && data.length ? Math.round(data[data.length - 1].revenue / totalStudents) : 0;

  const deleteMonth = (m) => save(data.filter(d => d.month !== m));

  return (
    <div>
      <SectionTitle icon="◈" title="매출 분석" sub="월별 매출, 학생 수 추이를 분석합니다" />
      
      <div style={styles.statsRow}>
        <StatCard label="총 매출" value={`${(totalRevenue / 10000).toFixed(0)}만원`} color="#00e5ff" />
        <StatCard label="월평균" value={`${(avgRevenue / 10000).toFixed(0)}만원`} color="#00e676" />
        <StatCard label="추이" value={trend >= 0 ? `▲ ${(trend / 10000).toFixed(0)}만` : `▼ ${(Math.abs(trend) / 10000).toFixed(0)}만`} color={trend >= 0 ? "#00e676" : "#ff5252"} />
        <StatCard label="인당 매출" value={avgPerStudent ? `${(avgPerStudent / 10000).toFixed(1)}만원` : "-"} color="#7c4dff" />
      </div>

      {/* Input */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>매출 데이터 입력</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
          <div>
            <label style={styles.label}>월</label>
            <select value={month} onChange={e => setMonth(e.target.value)} style={styles.select}>{MONTHS.map(m => <option key={m}>{m}</option>)}</select>
          </div>
          <div>
            <label style={styles.label}>매출(원)</label>
            <input type="number" value={revenue} onChange={e => setRevenue(e.target.value)} placeholder="5000000" style={styles.input} />
          </div>
          <div>
            <label style={styles.label}>총 학생 수</label>
            <input type="number" value={students} onChange={e => setStudents(e.target.value)} placeholder="30" style={styles.input} />
          </div>
          <div>
            <label style={styles.label}>신규 등록</label>
            <input type="number" value={newStudents} onChange={e => setNewStudents(e.target.value)} placeholder="5" style={styles.input} />
          </div>
          <div>
            <label style={styles.label}>퇴원</label>
            <input type="number" value={leavingStudents} onChange={e => setLeavingStudents(e.target.value)} placeholder="2" style={styles.input} />
          </div>
        </div>
        <button onClick={addData} style={{ ...styles.primaryBtn, marginTop: 12 }}>◈ 데이터 저장</button>
      </div>

      {/* Charts */}
      {data.length > 0 && (
        <>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>매출 추이</h3>
            <div style={{ height: 280 }}>
              <ResponsiveContainer>
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a4a" />
                  <XAxis dataKey="month" stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 12 }} />
                  <YAxis stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 12 }} tickFormatter={v => `${(v/10000).toFixed(0)}만`} />
                  <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} formatter={v => [`${v.toLocaleString()}원`, "매출"]} />
                  <Area type="monotone" dataKey="revenue" stroke="#00e5ff" fill="url(#salesGrad)" strokeWidth={2} dot={{ fill: "#00e5ff", r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>학생 수 변동</h3>
            <div style={{ height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a4a" />
                  <XAxis dataKey="month" stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 12 }} />
                  <YAxis stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} />
                  <Bar dataKey="newStudents" name="신규" fill="#00e676" radius={[4,4,0,0]} />
                  <Bar dataKey="leavingStudents" name="퇴원" fill="#ff5252" radius={[4,4,0,0]} />
                  <Bar dataKey="students" name="총원" fill="#00e5ff" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Data table */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>월별 데이터</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>{["월","매출","학생수","신규","퇴원","인당매출",""].map((h,i) => <th key={i} style={styles.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {data.map(d => (
                    <tr key={d.month} style={styles.tr}>
                      <td style={styles.td}>{d.month}</td>
                      <td style={styles.td}>{d.revenue.toLocaleString()}원</td>
                      <td style={styles.td}>{d.students}명</td>
                      <td style={{ ...styles.td, color: "#00e676" }}>+{d.newStudents}</td>
                      <td style={{ ...styles.td, color: "#ff5252" }}>-{d.leavingStudents}</td>
                      <td style={styles.td}>{d.students ? `${Math.round(d.revenue / d.students).toLocaleString()}원` : "-"}</td>
                      <td style={styles.td}><button onClick={() => deleteMonth(d.month)} style={styles.iconBtn}>🗑</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Analysis */}
          <div style={{ ...styles.card, borderColor: "#00e5ff33" }}>
            <h3 style={{ ...styles.cardTitle, color: "#00e5ff" }}>◈ JARVIS 매출 분석</h3>
            <div style={styles.aiText}>
              {data.length >= 3 && (() => {
                const recent3 = data.slice(-3);
                const isGrowing = recent3[2].revenue > recent3[0].revenue;
                const growthRate = recent3[0].revenue ? ((recent3[2].revenue - recent3[0].revenue) / recent3[0].revenue * 100).toFixed(1) : 0;
                const retentionIssue = data.some(d => d.leavingStudents > d.newStudents);
                const maxMonth = data.reduce((a, b) => a.revenue > b.revenue ? a : b);
                const minMonth = data.reduce((a, b) => a.revenue < b.revenue ? a : b);
                return (
                  <>
                    <p>▸ 최근 3개월 매출 추이: {isGrowing ? `성장세 (+${growthRate}%)` : `하락세 (${growthRate}%)`}</p>
                    <p>▸ 최고 매출월: {maxMonth.month} ({maxMonth.revenue.toLocaleString()}원)</p>
                    <p>▸ 최저 매출월: {minMonth.month} ({minMonth.revenue.toLocaleString()}원)</p>
                    {retentionIssue && <p style={{ color: "#ffab40" }}>⚠ 일부 월에서 퇴원이 신규 등록을 초과합니다. 학생 유지 전략이 필요합니다.</p>}
                    <p>▸ 월 평균 매출: {avgRevenue.toLocaleString()}원</p>
                    {avgPerStudent > 0 && <p>▸ 학생 인당 평균 매출: {avgPerStudent.toLocaleString()}원</p>}
                  </>
                );
              })()}
              {data.length < 3 && <p>3개월 이상 데이터가 쌓이면 상세 분석을 제공합니다.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── 3. RISK PANEL ──────────────────────────────────────────
function RiskPanel({ risks, save, logs }) {
  const [type, setType] = useState("instructor");
  const [name, setName] = useState("");
  const [category, setCategory] = useState(RISK_CATEGORIES.instructor[0]);
  const [level, setLevel] = useState(3);
  const [desc, setDesc] = useState("");
  const [status, setStatus] = useState("active");

  const addRisk = () => {
    if (!name.trim()) return;
    const r = { id: Date.now(), type, name: name.trim(), category, level, desc: desc.trim(), status, date: new Date().toISOString() };
    save([r, ...risks]);
    setName(""); setDesc(""); setLevel(3);
  };

  const deleteRisk = (id) => save(risks.filter(r => r.id !== id));
  const updateStatus = (id, s) => save(risks.map(r => r.id === id ? { ...r, status: s } : r));

  const instructorRisks = risks.filter(r => r.type === "instructor");
  const studentRisks = risks.filter(r => r.type === "student");
  const highRisks = risks.filter(r => r.level >= 4 && r.status === "active");
  const resolvedCount = risks.filter(r => r.status === "resolved").length;

  // Extract risk-related logs
  const riskLogs = logs.filter(l => ["강사", "학생", "문제"].includes(l.category));

  const levelColor = (lv) => lv >= 4 ? "#ff5252" : lv >= 3 ? "#ffab40" : "#00e676";
  const levelLabel = (lv) => ["", "매우 낮음", "낮음", "보통", "높음", "매우 높음"][lv];

  return (
    <div>
      <SectionTitle icon="⚠" title="위험요인 관리" sub="강사 및 학생의 위험요인을 추적합니다" />
      
      <div style={styles.statsRow}>
        <StatCard label="전체 위험" value={risks.length} color="#00e5ff" />
        <StatCard label="고위험" value={highRisks.length} color="#ff5252" />
        <StatCard label="강사 관련" value={instructorRisks.length} color="#ffab40" />
        <StatCard label="해결됨" value={resolvedCount} color="#00e676" />
      </div>

      {/* High risk alerts */}
      {highRisks.length > 0 && (
        <div style={{ ...styles.card, background: "linear-gradient(135deg, #1a0a0a, #0d2030)", borderColor: "#ff525255" }}>
          <h3 style={{ ...styles.cardTitle, color: "#ff5252" }}>🚨 고위험 알림</h3>
          {highRisks.map(r => (
            <div key={r.id} style={{ padding: "8px 12px", background: "#ff525210", borderRadius: 8, marginBottom: 6, borderLeft: "3px solid #ff5252" }}>
              <strong style={{ color: "#ff8a80" }}>[{r.type === "instructor" ? "강사" : "학생"}] {r.name}</strong> — {r.category}
              {r.desc && <p style={{ fontSize: 13, color: "#ccc", margin: "4px 0 0" }}>{r.desc}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>위험요인 등록</h3>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <button onClick={() => { setType("instructor"); setCategory(RISK_CATEGORIES.instructor[0]); }} style={{ ...styles.tag, background: type === "instructor" ? "#ffab40" : "#1a2a35", color: type === "instructor" ? "#0a1520" : "#8eacbb" }}>강사</button>
          <button onClick={() => { setType("student"); setCategory(RISK_CATEGORIES.student[0]); }} style={{ ...styles.tag, background: type === "student" ? "#7c4dff" : "#1a2a35", color: type === "student" ? "#fff" : "#8eacbb" }}>학생</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
          <div>
            <label style={styles.label}>이름</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="홍길동" style={styles.input} />
          </div>
          <div>
            <label style={styles.label}>카테고리</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={styles.select}>
              {RISK_CATEGORIES[type].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={styles.label}>위험도 ({levelLabel(level)})</label>
            <input type="range" min={1} max={5} value={level} onChange={e => setLevel(Number(e.target.value))} style={{ width: "100%", accentColor: levelColor(level) }} />
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <label style={styles.label}>상세 설명</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="상세 내용을 입력하세요..." style={styles.textarea} rows={2} />
        </div>
        <button onClick={addRisk} style={{ ...styles.primaryBtn, marginTop: 10 }}>⚠ 위험요인 등록</button>
      </div>

      {/* Risk Distribution */}
      {risks.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>위험도 분포</h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer>
                <BarChart data={[1,2,3,4,5].map(lv => ({ level: levelLabel(lv), count: risks.filter(r => r.level === lv).length }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a4a" />
                  <XAxis dataKey="level" stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 11 }} />
                  <YAxis stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} />
                  <Bar dataKey="count" name="건수" radius={[4,4,0,0]}>
                    {[1,2,3,4,5].map((lv, i) => <Cell key={i} fill={levelColor(lv)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>유형별 분포</h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={[{ name: "강사", value: instructorRisks.length }, { name: "학생", value: studentRisks.length }]} cx="50%" cy="50%" outerRadius={65} innerRadius={35} dataKey="value" label>
                    <Cell fill="#ffab40" /><Cell fill="#7c4dff" />
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Risk List */}
      {risks.length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>위험요인 목록</h3>
          {risks.map(r => (
            <div key={r.id} style={{ ...styles.logItem, borderLeft: `3px solid ${levelColor(r.level)}`, opacity: r.status === "resolved" ? 0.5 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <span style={{ ...styles.logTag, background: r.type === "instructor" ? "#ffab4030" : "#7c4dff30", color: r.type === "instructor" ? "#ffab40" : "#7c4dff" }}>
                    {r.type === "instructor" ? "강사" : "학생"}
                  </span>
                  <span style={{ ...styles.logTag, background: `${levelColor(r.level)}20`, color: levelColor(r.level) }}>
                    {levelLabel(r.level)}
                  </span>
                  <strong style={{ color: "#e0f0f8", fontSize: 14 }}>{r.name}</strong> — <span style={{ color: "#8eacbb", fontSize: 13 }}>{r.category}</span>
                  {r.desc && <p style={{ fontSize: 13, color: "#8eacbb", margin: "4px 0 0" }}>{r.desc}</p>}
                  <div style={{ fontSize: 11, color: "#5a7a8a", marginTop: 4 }}>{new Date(r.date).toLocaleString("ko-KR")}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)} style={{ ...styles.select, fontSize: 11, padding: "4px 6px" }}>
                    <option value="active">활성</option>
                    <option value="monitoring">관찰중</option>
                    <option value="resolved">해결됨</option>
                  </select>
                  <button onClick={() => deleteRisk(r.id)} style={styles.iconBtn}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Related logs */}
      {riskLogs.length > 0 && (
        <div style={{ ...styles.card, borderColor: "#ffab4033" }}>
          <h3 style={styles.cardTitle}>📋 관련 기록 (강사/학생/문제)</h3>
          {riskLogs.slice(0, 5).map(l => (
            <div key={l.id} style={{ padding: "6px 0", borderBottom: "1px solid #1a2a35", fontSize: 13, color: "#8eacbb" }}>
              <span style={styles.logTag}>{l.category}</span> {l.text}
            </div>
          ))}
          {riskLogs.length > 5 && <div style={{ fontSize: 12, color: "#5a7a8a", marginTop: 6 }}>...외 {riskLogs.length - 5}건</div>}
        </div>
      )}
    </div>
  );
}

// ─── 4. FINANCE PANEL ───────────────────────────────────────
function FinancePanel({ finance, save, salesData }) {
  const [f, setF] = useState(finance);
  useEffect(() => setF(finance), [finance]);

  const update = (key, val) => {
    const updated = { ...f, [key]: val };
    setF(updated);
    save(updated);
  };

  const totalCost = f.instructorCost + f.rent + f.utilities + f.marketing + f.otherCost;
  const profit = f.monthlyRevenue - totalCost;
  const profitRate = f.monthlyRevenue ? ((profit / f.monthlyRevenue) * 100).toFixed(1) : 0;
  const instructorRatio = f.monthlyRevenue ? ((f.instructorCost / f.monthlyRevenue) * 100).toFixed(1) : 0;
  const roi = f.investment > 0 ? ((profit * 12 / f.investment) * 100).toFixed(1) : 0;
  const breakEvenMonths = profit > 0 && f.investment > 0 ? Math.ceil(f.investment / profit) : "∞";

  const costBreakdown = [
    { name: "강사비", value: f.instructorCost, color: "#00e5ff" },
    { name: "임대료", value: f.rent, color: "#7c4dff" },
    { name: "공과금", value: f.utilities, color: "#00e676" },
    { name: "마케팅", value: f.marketing, color: "#ffab40" },
    { name: "기타", value: f.otherCost, color: "#ff6e40" },
  ].filter(c => c.value > 0);

  const riskFlags = [];
  if (Number(instructorRatio) > 60) riskFlags.push({ text: "강사비 비율이 60%를 초과합니다. 수익 구조 개선이 시급합니다.", level: "high" });
  else if (Number(instructorRatio) > 45) riskFlags.push({ text: "강사비 비율이 45%를 초과합니다. 적정 범위(30-45%)를 관리하세요.", level: "mid" });
  if (profit < 0) riskFlags.push({ text: "현재 월 적자 상태입니다. 비용 절감 또는 매출 증가 방안이 필요합니다.", level: "high" });
  if (Number(profitRate) < 15 && profit > 0) riskFlags.push({ text: "이윤율이 15% 미만입니다. 장기적 안정성을 위해 20% 이상을 목표로 하세요.", level: "mid" });
  if (f.investment > 0 && Number(breakEvenMonths) > 24) riskFlags.push({ text: `투자금 회수에 ${breakEvenMonths}개월 이상 소요됩니다. 수익 개선이 필요합니다.`, level: "mid" });

  return (
    <div>
      <SectionTitle icon="◆" title="자금 분석" sub="투자금, 비용, 이윤을 종합 분석합니다" />

      <div style={styles.statsRow}>
        <StatCard label="월 매출" value={`${(f.monthlyRevenue / 10000).toFixed(0)}만원`} color="#00e5ff" />
        <StatCard label="월 이윤" value={`${(profit / 10000).toFixed(0)}만원`} color={profit >= 0 ? "#00e676" : "#ff5252"} />
        <StatCard label="이윤율" value={`${profitRate}%`} color={Number(profitRate) >= 20 ? "#00e676" : "#ffab40"} />
        <StatCard label="투자회수" value={`${breakEvenMonths}개월`} color="#7c4dff" />
      </div>

      {/* Risk flags */}
      {riskFlags.length > 0 && (
        <div style={{ ...styles.card, borderColor: "#ff525233" }}>
          <h3 style={{ ...styles.cardTitle, color: "#ff5252" }}>🚨 재무 리스크</h3>
          {riskFlags.map((r, i) => (
            <div key={i} style={{ padding: "8px 12px", borderRadius: 6, marginBottom: 6, background: r.level === "high" ? "#ff525215" : "#ffab4015", borderLeft: `3px solid ${r.level === "high" ? "#ff5252" : "#ffab40"}`, fontSize: 13, color: "#ccc" }}>
              {r.level === "high" ? "🔴" : "🟡"} {r.text}
            </div>
          ))}
        </div>
      )}

      {/* Input fields */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>재무 데이터 입력</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
          {[
            { key: "investment", label: "총 투자금(원)", ph: "50000000" },
            { key: "monthlyRevenue", label: "월 매출(원)", ph: "8000000" },
            { key: "instructorCost", label: "강사비(원/월)", ph: "3000000" },
            { key: "rent", label: "임대료(원/월)", ph: "1500000" },
            { key: "utilities", label: "공과금(원/월)", ph: "300000" },
            { key: "marketing", label: "마케팅(원/월)", ph: "500000" },
            { key: "otherCost", label: "기타비용(원/월)", ph: "200000" },
          ].map(item => (
            <div key={item.key}>
              <label style={styles.label}>{item.label}</label>
              <input type="number" value={f[item.key] || ""} onChange={e => update(item.key, Number(e.target.value))} placeholder={item.ph} style={styles.input} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={styles.label}>메모</label>
          <textarea value={f.notes} onChange={e => update("notes", e.target.value)} placeholder="재무 관련 메모..." style={styles.textarea} rows={2} />
        </div>
      </div>

      {/* Charts */}
      {costBreakdown.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>비용 구조</h3>
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={costBreakdown} cx="50%" cy="50%" outerRadius={75} innerRadius={40} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                    {costBreakdown.map((c, i) => <Cell key={i} fill={c.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} formatter={v => `${v.toLocaleString()}원`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>수익 구조</h3>
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={[{ name: "매출", value: f.monthlyRevenue }, { name: "비용", value: totalCost }, { name: "이윤", value: Math.max(profit, 0) }]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a4a" />
                  <XAxis dataKey="name" stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 12 }} />
                  <YAxis stroke="#4a7a8a" tick={{ fill: "#8eacbb", fontSize: 11 }} tickFormatter={v => `${(v/10000).toFixed(0)}만`} />
                  <Tooltip contentStyle={{ background: "#0d2030", border: "1px solid #1a3a4a", color: "#e0f0f8" }} formatter={v => `${v.toLocaleString()}원`} />
                  <Bar dataKey="value" radius={[4,4,0,0]}>
                    <Cell fill="#00e5ff" /><Cell fill="#ff6e40" /><Cell fill={profit >= 0 ? "#00e676" : "#ff5252"} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Detailed analysis */}
      <div style={{ ...styles.card, borderColor: "#00e5ff33" }}>
        <h3 style={{ ...styles.cardTitle, color: "#00e5ff" }}>◆ JARVIS 재무 분석</h3>
        <div style={styles.aiText}>
          <p>▸ 강사비 비율: 매출 대비 <strong style={{ color: Number(instructorRatio) > 45 ? "#ff5252" : "#00e676" }}>{instructorRatio}%</strong> (적정: 30-45%)</p>
          <p>▸ 연간 예상 이윤: <strong style={{ color: profit >= 0 ? "#00e676" : "#ff5252" }}>{(profit * 12).toLocaleString()}원</strong></p>
          <p>▸ 연간 ROI: <strong>{roi}%</strong></p>
          <p>▸ 고정비(임대+공과금): {(f.rent + f.utilities).toLocaleString()}원 (매출 대비 {f.monthlyRevenue ? ((f.rent + f.utilities) / f.monthlyRevenue * 100).toFixed(1) : 0}%)</p>
          <p>▸ 변동비(강사+마케팅): {(f.instructorCost + f.marketing).toLocaleString()}원</p>
          {f.investment > 0 && <p>▸ 투자금 회수 예상: <strong>{breakEvenMonths}개월</strong></p>}
        </div>
      </div>
    </div>
  );
}

// ─── 5. DIRECTION PANEL ─────────────────────────────────────
function DirectionPanel({ directions, save, logs, risks, finance, salesData }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState("medium");
  const [timeframe, setTimeframe] = useState("short");

  const addDirection = () => {
    if (!title.trim()) return;
    const d = { id: Date.now(), title: title.trim(), content: content.trim(), priority, timeframe, status: "planned", date: new Date().toISOString() };
    save([d, ...directions]);
    setTitle(""); setContent("");
  };

  const deleteDir = (id) => save(directions.filter(d => d.id !== id));
  const updateDir = (id, key, val) => save(directions.map(d => d.id === id ? { ...d, [key]: val } : d));

  const priorityColor = { high: "#ff5252", medium: "#ffab40", low: "#00e676" };
  const priorityLabel = { high: "긴급", medium: "보통", low: "여유" };
  const timeframeLabel = { short: "단기(1-3개월)", mid: "중기(3-6개월)", long: "장기(6개월+)" };
  const statusLabel = { planned: "계획", inProgress: "진행중", done: "완료", canceled: "취소" };

  // Generate insights from all data
  const insights = [];
  const highRisks = risks.filter(r => r.level >= 4 && r.status === "active");
  if (highRisks.length > 0) insights.push({ type: "risk", text: `고위험 요인 ${highRisks.length}건 — ${highRisks.map(r => `${r.name}(${r.category})`).join(", ")}` });
  
  if (salesData.length >= 2) {
    const last2 = salesData.slice(-2);
    if (last2[1].revenue < last2[0].revenue) insights.push({ type: "sales", text: `최근 매출 하락 (${last2[0].month}: ${last2[0].revenue.toLocaleString()}원 → ${last2[1].month}: ${last2[1].revenue.toLocaleString()}원)` });
    if (last2[1].leavingStudents > last2[1].newStudents) insights.push({ type: "student", text: `학생 순유출 발생 (퇴원 ${last2[1].leavingStudents} > 신규 ${last2[1].newStudents})` });
  }

  const totalCost = finance.instructorCost + finance.rent + finance.utilities + finance.marketing + finance.otherCost;
  const profit = finance.monthlyRevenue - totalCost;
  if (profit < 0) insights.push({ type: "finance", text: `월 적자 ${Math.abs(profit).toLocaleString()}원 — 비용 절감 또는 매출 증가 필요` });
  const instrRatio = finance.monthlyRevenue ? (finance.instructorCost / finance.monthlyRevenue * 100) : 0;
  if (instrRatio > 50) insights.push({ type: "finance", text: `강사비 비율 ${instrRatio.toFixed(0)}% — 적정 수준(30-45%) 초과` });

  const recentProblemLogs = logs.filter(l => l.category === "문제").slice(0, 3);
  const recentIdeaLogs = logs.filter(l => l.category === "아이디어").slice(0, 3);

  return (
    <div>
      <SectionTitle icon="◎" title="학원 방향 설정" sub="전략 수립과 실행 계획을 관리합니다" />

      <div style={styles.statsRow}>
        <StatCard label="전략 수" value={directions.length} color="#00e5ff" />
        <StatCard label="진행중" value={directions.filter(d => d.status === "inProgress").length} color="#ffab40" />
        <StatCard label="완료" value={directions.filter(d => d.status === "done").length} color="#00e676" />
        <StatCard label="인사이트" value={insights.length} color="#7c4dff" />
      </div>

      {/* Comprehensive Insights */}
      {(insights.length > 0 || recentProblemLogs.length > 0 || recentIdeaLogs.length > 0) && (
        <div style={{ ...styles.card, borderColor: "#7c4dff33", background: "linear-gradient(135deg, #0d1530, #0d2030)" }}>
          <h3 style={{ ...styles.cardTitle, color: "#7c4dff" }}>🧠 JARVIS 종합 인사이트</h3>
          <div style={styles.aiText}>
            {insights.length > 0 && (
              <>
                <p style={{ color: "#ff8a80", fontWeight: 600, marginBottom: 6 }}>⚡ 주의 필요 사항</p>
                {insights.map((ins, i) => (
                  <div key={i} style={{ padding: "6px 10px", background: "#ff525210", borderRadius: 6, marginBottom: 4, fontSize: 13, borderLeft: "2px solid #ff5252" }}>
                    {ins.text}
                  </div>
                ))}
              </>
            )}
            {recentProblemLogs.length > 0 && (
              <>
                <p style={{ color: "#ffab40", fontWeight: 600, margin: "12px 0 6px" }}>📋 최근 기록된 문제</p>
                {recentProblemLogs.map(l => (
                  <div key={l.id} style={{ fontSize: 13, color: "#aaa", padding: "4px 0" }}>▸ {l.text}</div>
                ))}
              </>
            )}
            {recentIdeaLogs.length > 0 && (
              <>
                <p style={{ color: "#00e676", fontWeight: 600, margin: "12px 0 6px" }}>💡 최근 아이디어</p>
                {recentIdeaLogs.map(l => (
                  <div key={l.id} style={{ fontSize: 13, color: "#aaa", padding: "4px 0" }}>▸ {l.text}</div>
                ))}
              </>
            )}
            {insights.length === 0 && recentProblemLogs.length === 0 && recentIdeaLogs.length === 0 && (
              <p style={{ color: "#8eacbb" }}>데이터가 축적되면 자동으로 인사이트를 생성합니다.</p>
            )}
          </div>
        </div>
      )}

      {/* New Direction */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>새 전략 추가</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={styles.label}>전략 제목</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="예: 수학 전문반 개설" style={styles.input} />
          </div>
          <div>
            <label style={styles.label}>우선순위</label>
            <select value={priority} onChange={e => setPriority(e.target.value)} style={styles.select}>
              <option value="high">긴급</option>
              <option value="medium">보통</option>
              <option value="low">여유</option>
            </select>
          </div>
          <div>
            <label style={styles.label}>기간</label>
            <select value={timeframe} onChange={e => setTimeframe(e.target.value)} style={styles.select}>
              <option value="short">단기 (1-3개월)</option>
              <option value="mid">중기 (3-6개월)</option>
              <option value="long">장기 (6개월+)</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <label style={styles.label}>상세 내용</label>
          <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="실행 계획, 예상 비용, 기대 효과 등..." style={styles.textarea} rows={3} />
        </div>
        <button onClick={addDirection} style={{ ...styles.primaryBtn, marginTop: 10 }}>◎ 전략 추가</button>
      </div>

      {/* Directions list */}
      {directions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {directions.map(d => (
            <div key={d.id} style={{ ...styles.card, borderLeft: `3px solid ${priorityColor[d.priority]}`, opacity: d.status === "done" || d.status === "canceled" ? 0.6 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                    <span style={{ ...styles.logTag, background: `${priorityColor[d.priority]}25`, color: priorityColor[d.priority] }}>{priorityLabel[d.priority]}</span>
                    <span style={styles.logTag}>{timeframeLabel[d.timeframe]}</span>
                    <select value={d.status} onChange={e => updateDir(d.id, "status", e.target.value)} style={{ ...styles.select, fontSize: 11, padding: "2px 6px", background: "#0a1520" }}>
                      <option value="planned">📋 계획</option>
                      <option value="inProgress">🔄 진행중</option>
                      <option value="done">✅ 완료</option>
                      <option value="canceled">❌ 취소</option>
                    </select>
                  </div>
                  <h4 style={{ color: "#e0f0f8", fontSize: 15, margin: "0 0 4px", textDecoration: d.status === "canceled" ? "line-through" : "none" }}>{d.title}</h4>
                  {d.content && <p style={{ fontSize: 13, color: "#8eacbb", margin: 0, lineHeight: 1.5 }}>{d.content}</p>}
                  <div style={{ fontSize: 11, color: "#5a7a8a", marginTop: 6 }}>{new Date(d.date).toLocaleString("ko-KR")}</div>
                </div>
                <button onClick={() => deleteDir(d.id)} style={styles.iconBtn}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {directions.length === 0 && <div style={styles.empty}>아직 설정된 전략이 없습니다. 위에서 첫 전략을 추가해보세요!</div>}
    </div>
  );
}

// ─── SHARED COMPONENTS ──────────────────────────────────────
function SectionTitle({ icon, title, sub }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <h2 style={{ color: "#00e5ff", fontSize: 20, fontFamily: "'Orbitron', sans-serif", margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 24 }}>{icon}</span> {title}
      </h2>
      <p style={{ color: "#5a7a8a", fontSize: 13, margin: "4px 0 0 34px" }}>{sub}</p>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ flex: 1, minWidth: 100, background: "#0d2030", borderRadius: 10, padding: "14px 16px", border: `1px solid ${color}22`, textAlign: "center" }}>
      <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: "'Orbitron', sans-serif" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#5a7a8a", marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ─── STYLES ─────────────────────────────────────────────────
const styles = {
  container: {
    minHeight: "100vh",
    background: "#080e18",
    color: "#e0f0f8",
    fontFamily: "'Noto Sans KR', 'Pretendard', -apple-system, sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  scanline: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 9999,
    background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,229,255,0.015) 2px, rgba(0,229,255,0.015) 4px)",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px",
    borderBottom: "1px solid #1a2a35", background: "linear-gradient(180deg, #0d1a25, #080e18)",
  },
  logo: {
    width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
    background: "linear-gradient(135deg, #00e5ff, #00b8d4)", color: "#080e18", fontFamily: "'Orbitron', sans-serif",
    fontWeight: 900, fontSize: 20,
  },
  title: { fontFamily: "'Orbitron', sans-serif", fontSize: 18, color: "#00e5ff", letterSpacing: 3, fontWeight: 700 },
  subtitle: { fontSize: 11, color: "#4a7a8a", letterSpacing: 2 },
  clock: { textAlign: "right" },
  clockTime: { fontFamily: "'Share Tech Mono', monospace", fontSize: 16, color: "#00e5ff" },
  clockDate: { fontSize: 11, color: "#4a7a8a" },
  nav: {
    display: "flex", gap: 2, padding: "0 12px", background: "#0a1420", borderBottom: "1px solid #1a2a35", overflowX: "auto",
  },
  navBtn: {
    flex: 1, padding: "12px 8px", background: "transparent", border: "none", color: "#5a7a8a", cursor: "pointer",
    fontSize: 13, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    borderBottom: "2px solid transparent", transition: "all 0.2s", minWidth: 60,
  },
  navBtnActive: {
    color: "#00e5ff", borderBottomColor: "#00e5ff", background: "#00e5ff08",
  },
  navIcon: { fontSize: 18 },
  main: { padding: "16px 16px 80px", maxWidth: 900, margin: "0 auto" },
  card: {
    background: "#0d1a25", borderRadius: 12, padding: 16, border: "1px solid #1a2a35", marginBottom: 12,
  },
  cardTitle: { color: "#8eacbb", fontSize: 14, fontWeight: 600, margin: "0 0 12px", letterSpacing: 0.5 },
  input: {
    width: "100%", padding: "10px 12px", background: "#080e18", border: "1px solid #1a3a4a", borderRadius: 8,
    color: "#e0f0f8", fontSize: 14, outline: "none", boxSizing: "border-box",
  },
  textarea: {
    width: "100%", padding: "10px 12px", background: "#080e18", border: "1px solid #1a3a4a", borderRadius: 8,
    color: "#e0f0f8", fontSize: 14, outline: "none", resize: "vertical", fontFamily: "inherit", boxSizing: "border-box",
  },
  select: {
    width: "100%", padding: "10px 12px", background: "#080e18", border: "1px solid #1a3a4a", borderRadius: 8,
    color: "#e0f0f8", fontSize: 14, outline: "none", boxSizing: "border-box",
  },
  label: { display: "block", fontSize: 12, color: "#5a7a8a", marginBottom: 4, fontWeight: 500 },
  primaryBtn: {
    padding: "10px 24px", background: "linear-gradient(135deg, #00b8d4, #00e5ff)", border: "none", borderRadius: 8,
    color: "#080e18", fontWeight: 700, fontSize: 14, cursor: "pointer", letterSpacing: 0.5, marginTop: 8,
  },
  tag: {
    display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 12, cursor: "pointer", border: "none",
    fontWeight: 500,
  },
  logTag: {
    display: "inline-block", padding: "2px 8px", borderRadius: 12, fontSize: 11, background: "#1a2a35",
    color: "#8eacbb", marginRight: 6, fontWeight: 500,
  },
  logDate: { fontSize: 11, color: "#5a7a8a" },
  logText: { fontSize: 14, color: "#c8dce8", lineHeight: 1.6, margin: "6px 0 0" },
  logItem: {
    background: "#0d1a25", borderRadius: 10, padding: "12px 14px", border: "1px solid #1a2a35",
  },
  iconBtn: {
    background: "none", border: "none", cursor: "pointer", fontSize: 16, padding: "4px", opacity: 0.6,
    transition: "opacity 0.2s",
  },
  statsRow: {
    display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "8px 10px", fontSize: 12, color: "#5a7a8a", borderBottom: "1px solid #1a3a4a", fontWeight: 600 },
  td: { padding: "8px 10px", fontSize: 13, borderBottom: "1px solid #1a2a35", color: "#c8dce8" },
  tr: { transition: "background 0.15s" },
  aiText: { fontSize: 14, lineHeight: 1.7, color: "#c8dce8" },
  empty: {
    textAlign: "center", padding: "40px 20px", color: "#3a5a6a", fontSize: 14, background: "#0d1a25",
    borderRadius: 12, border: "1px dashed #1a3a4a",
  },
  footer: {
    position: "fixed", bottom: 0, left: 0, right: 0, padding: "10px 20px", background: "#080e18ee",
    borderTop: "1px solid #1a2a35", fontSize: 11, color: "#3a5a6a", display: "flex", alignItems: "center", gap: 8,
    backdropFilter: "blur(10px)",
  },
  footerDot: {
    width: 6, height: 6, borderRadius: "50%", background: "#00e676", animation: "pulse 2s infinite",
  },
};

// Global styles
const styleEl = document.createElement("style");
styleEl.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=Noto+Sans+KR:wght@300;400;500;600;700&display=swap');
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
  * { scrollbar-width: thin; scrollbar-color: #1a3a4a #080e18; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #080e18; }
  ::-webkit-scrollbar-thumb { background: #1a3a4a; border-radius: 3px; }
  input:focus, textarea:focus, select:focus { border-color: #00e5ff !important; box-shadow: 0 0 0 2px #00e5ff22; }
  button:hover { opacity: 0.9; }
`;
document.head.appendChild(styleEl);
