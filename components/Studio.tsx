// Layered studio scene. stage: 0 = roadside stall, 1-2 = corner shop, 3+ = agency office.
export default function Studio({ owned, name, stage = 0, power = true }: { owned: string[]; name: string; stage?: number; power?: boolean }) {
  const has = (id: string) => owned.includes(id);
  const office = stage >= 3, outdoors = stage < 1;
  const y = has("table") ? 350 : 360; // laptop sits on the table, or on a crate
  return (
    <svg viewBox="0 0 800 480" role="img" aria-label="Your studio" className="w-full rounded-2xl border-2 border-ink shadow-[6px_6px_0_#f2a900]">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset="1" stopColor="#ffe9b0" /></linearGradient></defs>
      {outdoors ? <g>
        <rect width="800" height="480" fill="url(#sky)" /><circle cx="690" cy="90" r="44" fill="#ffd34d" />
        <path d="M0 330h90v-70h70v50h60v-90h80v110h120v-60h90v80h130v-40h80v130H0z" fill="#9fb8a8" />
        <rect y="400" width="800" height="80" fill="#8a6d4b" />
        <rect x="140" y="130" width="10" height="270" fill="#5b4326" /><rect x="650" y="130" width="10" height="270" fill="#5b4326" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={120 + i * 56} y="110" width="56" height="40" fill={i % 2 ? "#14213d" : "#f2a900"} />)}
      </g> : <g>
        <rect width="800" height="480" fill={office ? "#1d3557" : "#dfe9e2"} />
        <rect y="400" width="800" height="80" fill={office ? "#2b3a55" : "#b8895a"} />
        <rect x="90" y="120" width="150" height="190" rx="8" fill={office ? "#7fb7e6" : "#bfe3f5"} stroke="#14213d" strokeWidth="6" />
        <path d="M165 120v190M90 215h150" stroke="#14213d" strokeWidth="4" />
        {office ? <g>
          <rect x="560" y="120" width="70" height="90" fill="#f2a900" stroke="#fff" strokeWidth="5" /><rect x="650" y="150" width="80" height="60" fill="#1f7a4d" stroke="#fff" strokeWidth="5" />
          <rect x="690" y="340" width="22" height="60" rx="4" fill="#8a5a3a" /><circle cx="700" cy="320" r="34" fill="#2f9e60" /><circle cx="672" cy="342" r="24" fill="#1f7a4d" />
        </g> : <g><rect x="560" y="140" width="110" height="260" rx="6" fill="#8a5a3a" stroke="#14213d" strokeWidth="5" /><circle cx="650" cy="275" r="7" fill="#ffd34d" /></g>}
      </g>}
      {has("sign") && <g><rect x="300" y="40" width="200" height="48" rx="8" fill="#fff" stroke="#14213d" strokeWidth="3" /><text x="400" y="71" textAnchor="middle" fontSize="20" fontWeight="800" fill="#14213d">{name.slice(0, 14)} Studio</text></g>}
      {has("generator") && <g>
        <rect x="120" y="340" width="120" height="70" rx="8" fill="#b5432b" stroke="#14213d" strokeWidth="3" /><rect x="135" y="355" width="50" height="22" fill="#14213d" /><circle cx="215" cy="366" r="9" fill="#ffd34d" />
        <rect x="130" y="410" width="100" height="6" fill="#14213d" />
        {[0, 1, 2].map((i) => <circle key={i} className="puff" cx={150 + i * 8} cy="330" r="9" fill="#9aa3ad" style={{ animationDelay: `${i * 0.7}s` }} />)}
      </g>}
      {has("table") ? <g><rect x="230" y="370" width="340" height="18" rx="4" fill="#6b4f2e" /><rect x="245" y="388" width="14" height="22" fill="#6b4f2e" /><rect x="541" y="388" width="14" height="22" fill="#6b4f2e" /></g>
        : <g><rect x="330" y="360" width="140" height="50" rx="4" fill="#a9774a" /><path d="M330 376h140M330 393h140" stroke="#7a5230" strokeWidth="3" /></g>}
      <rect x="340" y={y + 6} width="120" height="8" rx="3" fill="#6b7280" />
      {has("laptop") ? <g><rect x="352" y={y - 66} width="96" height="74" rx="6" fill="#14213d" /><rect x="360" y={y - 58} width="80" height="58" rx="3" fill="#1b3a6b" /><path className="glow" d={`M368 ${y - 44}h50M368 ${y - 32}h64M368 ${y - 20}h38`} stroke="#7fe0ff" strokeWidth="4" strokeLinecap="round" /></g>
        : <g><rect x="360" y={y - 56} width="80" height="62" rx="4" fill="#4b5563" /><rect x="366" y={y - 50} width="68" height="48" fill="#9ca3af" /><path d={`M390 ${y - 50}l12 18-8 10 14 20`} stroke="#4b5563" strokeWidth="2" fill="none" /></g>}
      <ellipse cx="400" cy="440" rx="44" ry="10" fill="#14213d" /><rect x="370" y="422" width="60" height="16" rx="6" fill="#2b3a55" />
      {has("fan") && <g><rect x="637" y="320" width="6" height="90" fill="#14213d" /><ellipse cx="640" cy="412" rx="30" ry="8" fill="#14213d" />
        <circle cx="640" cy="290" r="40" fill="none" stroke="#14213d" strokeWidth="4" />
        <g className="spin" style={{ transformOrigin: "640px 290px" }}>{[0, 120, 240].map((a) => <ellipse key={a} cx="640" cy="270" rx="9" ry="18" fill="#4fa3d1" transform={`rotate(${a} 640 290)`} />)}</g><circle cx="640" cy="290" r="6" fill="#14213d" /></g>}
      {!power && <rect width="800" height="480" fill="#0b1020" opacity=".4" />}
      <g><line x1="250" y1="0" x2="250" y2="58" stroke="#14213d" strokeWidth="3" /><circle cx="250" cy="70" r="14" fill={power ? "#ffd34d" : "#6b7280"} stroke="#14213d" strokeWidth="2" />{power && <circle className="glow" cx="250" cy="70" r="32" fill="#ffd34d" opacity=".35" />}</g>
    </svg>
  );
}
