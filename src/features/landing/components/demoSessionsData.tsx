import type { ReactNode } from "react";

export type DemoSubjectKey = "science" | "maths" | "geography";

export interface DemoGoalStat {
  name: string;
  score: string;
  pct: number;
  amber: boolean;
}

export interface DemoSessionConfig {
  id: DemoSubjectKey;
  tabLabel: string;
  title: string;
  openingQuestion: string;
  misconception: {
    rawStudentText: string;
    diffHtml: string;
    correctAnswer: string;
    visualTitle: string;
    visualTag: string;
    visualType: "correction" | "visual";
    renderVisualSvg: () => ReactNode;
    aiFollowUp: string;
  };
  mastery: {
    studentText: string;
    verifiedAnswer: string;
    aiConfirmation: string;
  };
  mcq: {
    question: string;
    correctText: string;
    wrongText: string;
    verifiedSummary: string;
    aiCorrectReply: string;
    aiWrongReply: string;
  };
  summary: {
    scoreText: string;
    wrongScoreText: string;
    total: number;
    correct: number;
    wrong: number;
    goals: DemoGoalStat[];
    mistake: string;
    improve: string;
  };
  revision: {
    title: string;
    concepts: string[];
    practiceNext: string;
  };
}

export const HERO_DEMO_SESSIONS: DemoSessionConfig[] = [
  {
    id: "science",
    tabLabel: "Science",
    title: "Class 8 Science · Force & Motion",
    openingQuestion:
      "Two teams pull the same heavy crate in tug-of-war: Team A pulls left with 80 N and Team B pulls right with 50 N. Which way does the crate move, and what is the net force?",
    misconception: {
      rawStudentText: "Both teams pull hard, so the forces add up to 130 N.",
      diffHtml:
        "Both teams pull <del>so forces add up to 130 N.</del> <ins>in opposite ways, so net force = 80 - 50 = 30 N left.</ins>",
      correctAnswer:
        "Opposite forces subtract! Net force = 80 N - 50 N = 30 N toward the stronger pull (left).",
      visualTitle: "Force Vector Cancellation (F_net = F₁ - F₂)",
      visualTag: "Correction Aid",
      visualType: "correction",
      renderVisualSvg: () => (
        <svg viewBox="0 0 320 128" className="w-full h-auto block" role="img" aria-label="Force vector tug of war diagram showing 80 N left minus 50 N right equals 30 N left">
          <rect x="0" y="96" width="320" height="32" fill="#f1f5f9" />
          <line x1="12" y1="96" x2="308" y2="96" stroke="#94a3b8" strokeWidth="2" />
          <g className="cloop-anim-crate">
            <rect x="132" y="54" width="56" height="42" rx="7" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.2" />
            <text x="160" y="79" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4c1d95">
              Crate
            </text>
            <line x1="128" y1="75" x2="52" y2="75" stroke="#7c3aed" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="44,75 56,68 56,82" fill="#7c3aed" />
            <rect x="44" y="47" width="58" height="18" rx="9" fill="#7c3aed" />
            <text x="73" y="59" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
              80 N ←
            </text>
            <line x1="192" y1="75" x2="244" y2="75" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" opacity="0.72" />
            <polygon points="252,75 240,69 240,81" fill="#ef4444" opacity="0.72" />
            <rect x="206" y="47" width="52" height="18" rx="9" fill="#fee2e2" stroke="#fca5a5" />
            <text x="232" y="59" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">
              → 50 N
            </text>
          </g>
          <rect x="38" y="10" width="244" height="24" rx="12" fill="#f0fdf4" stroke="#86efac" strokeWidth="1.3" />
          <text x="160" y="25" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#15803d">
            F_net = 80 N - 50 N = 30 N ← Moves Left
          </text>
        </svg>
      ),
      aiFollowUp:
        "Look at the diagram: when opposing pulls partially cancel, 30 N pushes left. Now suppose Team B pulls harder so both sides pull with 80 N. What happens to the crate?",
    },
    mastery: {
      studentText:
        "Net force becomes 80 - 80 = 0 N, so forces are balanced and the crate stays still.",
      verifiedAnswer:
        "0 N balanced force — equal and opposite pulls leave the crate stationary.",
      aiConfirmation:
        "Spot on — equal opposite forces cancel completely to zero net force.",
    },
    mcq: {
      question:
        "You push a book across a table with 12 N right while friction resists with 4 N left. Which statement is right?",
      correctText: "Net force is 8 N right, so the book accelerates to the right.",
      wrongText: "Forces add up to 16 N right because both act on the book.",
      verifiedSummary: "Unbalanced net force = 12 N - 4 N = 8 N right.",
      aiCorrectReply:
        "Great intuition — subtracting opposing friction leaves an 8 N unbalanced force moving the book right.",
      aiWrongReply:
        "Friction opposes the push in the opposite direction, so you subtract 4 N from 12 N to get 8 N right.",
    },
    summary: {
      scoreText: "2 / 3",
      wrongScoreText: "1 / 3",
      total: 3,
      correct: 2,
      wrong: 1,
      goals: [
        { name: "Goal 1: Subtract opposite forces", score: "100% (2/2)", pct: 100, amber: false },
        { name: "Goal 2: Balanced vs unbalanced", score: "50% (1/2)", pct: 50, amber: true },
      ],
      mistake: "Added opposing vectors (1×)",
      improve: "Direction-aware net force sign (50%)",
    },
    revision: {
      title: "Force: Push, Pull & Net Force",
      concepts: [
        "Same-direction forces add up; opposite-direction forces subtract (F_net = F₁ - F₂).",
        "Balanced forces (F_net = 0 N) cause zero change in motion.",
      ],
      practiceNext:
        "Apply unbalanced net force to sliding friction, gravity, and inclined ramps.",
    },
  },
  {
    id: "maths",
    tabLabel: "Maths",
    title: "Class 9 Maths · Linear Graphs",
    openingQuestion:
      "Look at the line y = 2x - 4. Without plotting a whole table, where does this line cut the y-axis, and how steep is it?",
    misconception: {
      rawStudentText: "It crosses the y-axis at +2 and goes down by 4.",
      diffHtml:
        "It crosses <del>the y-axis at +2 and goes down by 4.</del> <ins>at (0, -4) and climbs +2 up for every +1 step right.</ins>",
      correctAnswer:
        "In y = mx + c, c = -4 gives the y-intercept (0, -4) and m = +2 is the upward slope (rise/run).",
      visualTitle: "Animated Plot: y = 2x - 4 (Rise +2, Run +1)",
      visualTag: "Visual Explanation",
      visualType: "visual",
      renderVisualSvg: () => (
        <svg viewBox="0 0 320 165" className="w-full h-auto block" role="img" aria-label="Animated linear coordinate plot of y equals 2x minus 4 with intercepts (0, -4) and (2, 0)">
          <g stroke="#e2e8f0" strokeWidth="1">
            <line x1="40" y1="20" x2="280" y2="20" />
            <line x1="40" y1="45" x2="280" y2="45" />
            <line x1="40" y1="70" x2="280" y2="70" />
            <line x1="40" y1="95" x2="280" y2="95" />
            <line x1="40" y1="120" x2="280" y2="120" />
            <line x1="40" y1="145" x2="280" y2="145" />
            <line x1="70" y1="12" x2="70" y2="154" />
            <line x1="115" y1="12" x2="115" y2="154" />
            <line x1="160" y1="12" x2="160" y2="154" />
            <line x1="205" y1="12" x2="205" y2="154" />
            <line x1="250" y1="12" x2="250" y2="154" />
          </g>
          <line x1="35" y1="70" x2="285" y2="70" stroke="#475569" strokeWidth="1.6" />
          <line x1="115" y1="10" x2="115" y2="156" stroke="#475569" strokeWidth="1.6" />
          <text x="278" y="65" fontSize="9.5" fontWeight="700" fill="#475569">
            x
          </text>
          <text x="121" y="20" fontSize="9.5" fontWeight="700" fill="#475569">
            y
          </text>
          <text x="103" y="81" fontSize="8.5" fill="#64748b">
            0
          </text>
          <polyline
            points="115,120 160,120 160,95"
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <text x="137" y="131" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#059669">
            run +1
          </text>
          <text x="180" y="110" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#059669">
            rise +2
          </text>
          <line
            x1="79"
            y1="142"
            x2="268"
            y2="31"
            stroke="#7c3aed"
            strokeWidth="3"
            strokeLinecap="round"
            className="cloop-anim-draw"
          />
          <circle cx="115" cy="120" r="4.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" className="cloop-anim-pulse" />
          <rect x="44" y="110" width="60" height="16" rx="8" fill="#fef2f2" stroke="#fca5a5" />
          <text x="74" y="121" textAnchor="middle" fontSize="9" fontWeight="800" fill="#b91c1c">
            (0, -4)
          </text>
          <circle cx="205" cy="70" r="4.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="1.5" className="cloop-anim-pulse" />
          <rect x="190" y="45" width="56" height="16" rx="8" fill="#f3e8ff" stroke="#d8b4fe" />
          <text x="218" y="56" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b21a8">
            (2, 0)
          </text>
        </svg>
      ),
      aiFollowUp:
        "Notice the line starts at (0, -4) and climbs +2 for each step right. Using the graph or y = 0, at what exact x-coordinate does it cross the x-axis?",
    },
    mastery: {
      studentText:
        "Setting 2x - 4 = 0 gives x = 2, so it crosses the x-axis at (2, 0).",
      verifiedAnswer:
        "(2, 0) — two steps right (+1, +1) brings y from -4 up to 0.",
      aiConfirmation:
        "Exact — both algebra (2x - 4 = 0) and the slope triangle land right on (2, 0).",
    },
    mcq: {
      question: "How does the graph of y = -2x + 1 look compared to y = 2x + 1?",
      correctText:
        "Both hit (0, 1), but negative slope -2 goes downward left-to-right.",
      wrongText:
        "Negative slope shifts the whole line below the y-axis cleanly.",
      verifiedSummary: "Negative slope m < 0 tilts downward as x increases.",
      aiCorrectReply:
        "Spot on — c fixes the y-intercept height while the sign of m controls upward vs. downward tilt.",
      aiWrongReply:
        "Check c first: both still cross (0, 1), but m = -2 makes the line slant downward as x moves right.",
    },
    summary: {
      scoreText: "2 / 3",
      wrongScoreText: "1 / 3",
      total: 3,
      correct: 2,
      wrong: 1,
      goals: [
        { name: "Goal 1: Slope (m) & intercept (c)", score: "100% (2/2)", pct: 100, amber: false },
        { name: "Goal 2: Axis intercepts", score: "50% (1/2)", pct: 50, amber: true },
      ],
      mistake: "Swapped m and c (1×)",
      improve: "Reading rise/run from equations (50%)",
    },
    revision: {
      title: "Linear Equations & Coordinate Graphs",
      concepts: [
        "In y = mx + c, (0, c) is the y-intercept and m = rise / run is the slope.",
        "Find the x-intercept by setting y = 0 and solving for x.",
      ],
      practiceNext:
        "Solve simultaneous pairs of linear equations by spotting where two lines intersect.",
    },
  },
  {
    id: "geography",
    tabLabel: "Geography",
    title: "Class 9 Geography · Monsoon Rain",
    openingQuestion:
      "During June, Mumbai gets heavy monsoon rain while Pune — just 150 km inland — stays dry. Why does rain drop sharply right after Mumbai?",
    misconception: {
      rawStudentText: "Pune is hotter inland so clouds evaporate before reaching there.",
      diffHtml:
        "Pune <del>is hotter so clouds evaporate before arriving.</del> <ins>lies in the dry rain shadow behind the Western Ghats.</ins>",
      correctAnswer:
        "Moist Arabian Sea winds hit the Western Ghats, cool as they rise, drop rain on Mumbai (windward), and reach Pune dry (leeward).",
      visualTitle: "Monsoon Map: Mumbai -> Pune Rain Shadow",
      visualTag: "Concept Visual",
      visualType: "visual",
      renderVisualSvg: () => (
        <svg viewBox="0 0 320 155" className="w-full h-auto block" role="img" aria-label="Animated Western Ghats monsoon relief map showing wet Mumbai windward slope and dry Pune rain shadow">
          <rect x="0" y="0" width="320" height="155" fill="#f0f9ff" />
          <path d="M0,122 Q45,118 92,122 L92,155 L0,155 Z" fill="#38bdf8" opacity="0.45" />
          <text x="44" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0369a1">
            Arabian Sea
          </text>
          <path d="M90,122 L126,120 L165,48 L206,96 L320,98 L320,155 L90,155 Z" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.6" />
          <path d="M188,76 L206,96 L320,98 L320,155 L188,155 Z" fill="#fef3c7" opacity="0.72" />
          <text x="165" y="114" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#14532d">
            Western
          </text>
          <text x="165" y="124" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#14532d">
            Ghats
          </text>
          <circle cx="110" cy="118" r="4" fill="#2563eb" />
          <text x="115" y="138" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3a8a">
            Mumbai
          </text>
          <circle cx="255" cy="96" r="4" fill="#d97706" />
          <text x="255" y="114" textAnchor="middle" fontSize="9" fontWeight="800" fill="#92400e">
            Pune (Rain Shadow)
          </text>
          <path d="M14,104 C56,104 92,98 148,44" fill="none" stroke="#0284c7" strokeWidth="2.6" className="cloop-anim-wind" />
          <polygon points="151,40 141,44 147,51" fill="#0284c7" />
          <text x="26" y="78" fontSize="8.5" fontWeight="800" fill="#0369a1">
            Moist SW Wind
          </text>
          <ellipse cx="148" cy="30" rx="28" ry="12" fill="#94a3b8" />
          <ellipse cx="134" cy="34" rx="18" ry="9" fill="#cbd5e1" />
          <g stroke="#0284c7" strokeWidth="1.8" strokeLinecap="round">
            <line x1="128" y1="45" x2="123" y2="57" className="cloop-anim-rain" />
            <line x1="142" y1="47" x2="137" y2="59" className="cloop-anim-rain" style={{ animationDelay: "0.3s" }} />
            <line x1="154" y1="46" x2="149" y2="58" className="cloop-anim-rain" style={{ animationDelay: "0.6s" }} />
          </g>
          <path d="M180,44 C216,58 242,74 294,76" fill="none" stroke="#d97706" strokeWidth="2.4" className="cloop-anim-wind" />
          <polygon points="299,76 289,71 289,81" fill="#d97706" />
          <text x="252" y="54" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#b45309">
            Dry Sinking Air
          </text>
        </svg>
      ),
      aiFollowUp:
        "Watch the map: moist ocean winds hit the Western Ghats and climb up. Why does forcing air upward make it rain heavily BEFORE reaching the other side?",
    },
    mastery: {
      studentText:
        "As moist air rises up the mountain, it cools and condenses into heavy rain, leaving dry air to sink over Pune.",
      verifiedAnswer:
        "Cooling while rising condenses moisture on the windward slope; descending leeward air warms and stays dry.",
      aiConfirmation:
        "Exact geographic reasoning — relief forces cooling, condensation, and rainfall on the windward side.",
    },
    mcq: {
      question:
        "Using the same rule, why does Mawsynram get extreme rain while Shillong nearby receives much less?",
      correctText:
        "Mawsynram sits on the windward Khasi Hills slope; Shillong lies in the leeward rain shadow.",
      wrongText:
        "Shillong sits directly along the Bay of Bengal coast with calmer winds.",
      verifiedSummary:
        "Khasi Hills funnel & lift moist winds over Mawsynram, putting Shillong in a rain shadow.",
      aiCorrectReply:
        "Spot on — hills act as a barrier that wrings out rain on the windward side every monsoon.",
      aiWrongReply:
        "Remember the mountain barrier rule: Shillong sits inland behind the Khasi Hills ridge in the dry leeward shadow.",
    },
    summary: {
      scoreText: "2 / 3",
      wrongScoreText: "1 / 3",
      total: 3,
      correct: 2,
      wrong: 1,
      goals: [
        { name: "Goal 1: Orographic uplift & cooling", score: "100% (2/2)", pct: 100, amber: false },
        { name: "Goal 2: Rain shadow zones", score: "50% (1/2)", pct: 50, amber: true },
      ],
      mistake: "Distance / heat misconception (1×)",
      improve: "Windward vs. leeward air cooling (50%)",
    },
    revision: {
      title: "Indian Monsoon & Orographic Rainfall",
      concepts: [
        "Windward slopes force warm moist ocean air upward, causing cooling, condensation, and heavy rain.",
        "Leeward slopes receive dry descending air, creating rain shadow cities like Pune & Leh.",
      ],
      practiceNext:
        "Locate India's windward coasts and major rain-shadow regions on the political map.",
    },
  },
];
