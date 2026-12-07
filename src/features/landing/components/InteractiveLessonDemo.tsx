import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Copy,
  Download,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  ChevronRight,
} from "lucide-react";
import { DiffText } from "@/features/chat/components/DiffText";

const TOTAL_STAGES = 7;

const mcqChoices = [
  {
    id: "correct" as const,
    text: "Liquid pressure increases with depth, pushing harder near the bottom.",
    isCorrect: true,
  },
  {
    id: "wrong" as const,
    text: "Concrete settles downward while drying, making the base heavier.",
    isCorrect: false,
  },
];

function TutorAvatar() {
  return (
    <div
      style={{
        width: 26,
        height: 26,
        borderRadius: "50%",
        flexShrink: 0,
        background: "linear-gradient(135deg, #7c3aed, #9333ea)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#ffffff",
        fontSize: 10,
        fontWeight: 800,
        marginTop: 2,
        boxShadow: "0 2px 6px rgba(124, 58, 237, 0.2)",
      }}
    >
      C.
    </div>
  );
}

export function InteractiveLessonDemo(): JSX.Element {
  const navigate = useNavigate();
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  // Authentic single-stream TopicChat sequence matching real screenshots:
  // 1: C. Probe question
  // 2: Student red CorrectionBubble (😢 + diff + CORRECT ANSWER box) + C. follow-up question
  // 3: Student green CorrectionBubble (😊 + VERIFIED ANSWER box) + C. confirmation
  // 4: C. MCQ check card (clean purple rounded buttons)
  // 5: Student MCQ CorrectionBubble (😊 or 😢) + C. reasoning response
  // 6: Inline Session Summary Card (Predicted Score + Goal Breakdown + Common Mistakes)
  // 7: Inline Revision Sheet + "🎉 Session Complete! All learning goals achieved."
  const [stage, setStage] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showTyping, setShowTyping] = useState<boolean>(false);
  const [selectedMcq, setSelectedMcq] = useState<"correct" | "wrong" | null>(null);
  const [copiedSheet, setCopiedSheet] = useState<boolean>(false);

  const goalsDone =
    selectedMcq === "correct" || stage >= 5 ? 2 : stage >= 3 ? 1 : 0;
  const goalsPct = Math.round((goalsDone / 2) * 100);

  // Scroll only inside the demo chat viewport (never scrolls browser window)
  useEffect(() => {
    if (!scrollBoxRef.current) return;
    scrollBoxRef.current.scrollTop = scrollBoxRef.current.scrollHeight;
  }, [stage, showTyping, selectedMcq]);

  // Auto-play through all 7 real TopicChat beats
  useEffect(() => {
    if (!isPlaying) return;

    let innerTimer: number | undefined;
    const stepTimer = window.setTimeout(() => {
      if (stage < TOTAL_STAGES) {
        setShowTyping(true);
        innerTimer = window.setTimeout(() => {
          setShowTyping(false);
          setStage((prev) => {
            const next = Math.min(TOTAL_STAGES, prev + 1);
            if (next >= 5 && !selectedMcq) {
              setSelectedMcq("correct");
            }
            return next;
          });
        }, 650);
      } else {
        setIsPlaying(false);
      }
    }, 2400);

    return () => {
      window.clearTimeout(stepTimer);
      if (innerTimer) window.clearTimeout(innerTimer);
    };
  }, [isPlaying, stage, selectedMcq]);

  const handleReplay = () => {
    setSelectedMcq(null);
    setCopiedSheet(false);
    setShowTyping(false);
    setStage(1);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    setShowTyping(false);
    setIsPlaying((prev) => !prev);
  };

  const handleAdvanceStep = () => {
    setIsPlaying(false);
    setShowTyping(false);
    setStage((prev) => {
      const next = Math.min(TOTAL_STAGES, prev + 1);
      if (next >= 5 && !selectedMcq) {
        setSelectedMcq("correct");
      }
      return next;
    });
  };

  const handlePickMcq = (choiceId: "correct" | "wrong") => {
    setIsPlaying(false);
    setSelectedMcq(choiceId);
    setStage((prev) => Math.max(prev, 5));
  };

  return (
    <div
      aria-label="Class 8 Science Pressure interactive lesson demo"
      className="rounded-2xl border border-purple-200/80 bg-[#f8f7fc] shadow-sm overflow-hidden flex flex-col"
    >
      {/* Top Bar */}
      <div className="px-4 py-2.5 bg-white border-b border-zinc-200/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs sm:text-sm font-bold text-zinc-950 truncate">
            Class 8 Science · Pressure
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay lesson demo"
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-600 hover:bg-purple-700 text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restart</span>
          </button>
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pause interactive demo" : "Play interactive demo"}
            className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full border border-amber-500 bg-amber-400 hover:bg-amber-500 text-zinc-950 shadow-xs transition-colors"
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>
        </div>
      </div>

      {/* Real TopicChat Goals Subheader Strip */}
      <div
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #e9d5ff",
          padding: "7px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-[#f3e8ff] flex items-center justify-center">
            <Trophy className="w-3 h-3 text-[#7e22ce]" />
          </div>
          <span className="text-xs font-bold text-[#1e1b4b]">Learning Goals</span>
          <span
            className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#f3e8ff] text-[#6b21a8] border border-[#e9d5ff]"
          >
            {goalsDone} / 2 ({goalsPct}%)
          </span>
        </div>
      </div>

      {/* Single Continuous Chat Timeline */}
      <div
        ref={scrollBoxRef}
        className="p-4 h-[420px] sm:h-[440px] overflow-y-auto text-left space-y-4"
      >
        {/* 1. AI Opening Probe Question */}
        <div className="flex items-start gap-2.5">
          <TutorAvatar />
          <div className="max-w-[85%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] px-3.5 py-2.5 shadow-xs flex items-start justify-between gap-2">
            <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
              Why do you think water tanks are kept on the roof?
            </span>
            <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
          </div>
        </div>

        {/* 2. Student Misconception CorrectionBubble (Red 😢 + Diff + CORRECT ANSWER inset) + C. Follow-up */}
        {stage >= 2 && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex justify-end">
              <div className="relative max-w-[86%]">
                <div
                  style={{
                    background: "#fef2f2",
                    border: "1.5px solid #fca5a5",
                    borderRadius: "18px 18px 4px 18px",
                    padding: "10px 14px",
                    color: "#7f1d1d",
                  }}
                >
                  <div className="text-xs sm:text-[13.5px] font-medium leading-relaxed">
                    <DiffText html="So the water stays <del>clean and away from dust.</del> <ins>pressurised enough to flow down faster.</ins>" />
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      padding: "8px 10px",
                      background: "#f0fdf4",
                      border: "1.5px solid #86efac",
                      borderRadius: 10,
                    }}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#15803d] mb-0.5">
                      Correct Answer:
                    </div>
                    <div className="text-[11.5px] text-[#14532d] leading-snug">
                      Roof tanks create downward water pressure so taps flow faster, not just to keep dust out.
                    </div>
                  </div>
                </div>
                <span
                  aria-label="Needs correction emoji"
                  style={{
                    position: "absolute",
                    bottom: -8,
                    right: 10,
                    fontSize: 16,
                    background: "#fef2f2",
                    borderRadius: "50%",
                    padding: "1px 3px",
                    lineHeight: 1,
                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                  }}
                >
                  😢
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <TutorAvatar />
              <div className="max-w-[85%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] px-3.5 py-2.5 shadow-xs flex items-start justify-between gap-2">
                <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
                  Close — think about height and gravity. If the tank sat on the ground, would a ground-floor tap flow faster or slower?
                </span>
                <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
              </div>
            </div>
          </div>
        )}

        {/* 3. Student Self-Corrected CorrectionBubble (Green 😊 + VERIFIED ANSWER) + C. Confirmation */}
        {stage >= 3 && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex justify-end">
              <div className="relative max-w-[86%]">
                <div
                  style={{
                    background: "#f0fdf4",
                    border: "1.5px solid #86efac",
                    borderRadius: "18px 18px 4px 18px",
                    padding: "10px 14px",
                    color: "#14532d",
                  }}
                >
                  <div className="text-xs sm:text-[13.5px] font-medium leading-relaxed">
                    Slower, because a taller column of water pushes down harder from the roof.
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      padding: "8px 10px",
                      background: "#f0fdf4",
                      border: "1.5px solid #86efac",
                      borderRadius: 10,
                    }}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#15803d] mb-0.5">
                      Verified Answer:
                    </div>
                    <div className="text-[11.5px] text-[#14532d] leading-snug">
                      Slower — a taller water column exerts higher pressure downward.
                    </div>
                  </div>
                </div>
                <span
                  aria-label="Mastered emoji"
                  style={{
                    position: "absolute",
                    bottom: -8,
                    right: 10,
                    fontSize: 16,
                    background: "#f0fdf4",
                    borderRadius: "50%",
                    padding: "1px 3px",
                    lineHeight: 1,
                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                  }}
                >
                  😊
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <TutorAvatar />
              <div className="max-w-[85%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] px-3.5 py-2.5 shadow-xs flex items-start justify-between gap-2">
                <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
                  Good — a taller water column pushes down harder at the tap.
                </span>
                <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
              </div>
            </div>
          </div>
        )}

        {/* 4. Interactive MCQ Question Card inside AI Bubble (Exact TopicChat Option Style) */}
        {stage >= 4 && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex items-start gap-2.5">
              <TutorAvatar />
              <div className="w-full max-w-[88%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] overflow-hidden shadow-xs">
                <div className="px-3.5 pt-3 pb-2 flex items-start justify-between gap-2">
                  <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
                    A dam holds back a deep lake. Which statement explains why the dam wall is wider at the bottom than at the top?
                  </span>
                  <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
                </div>
                <div className="px-3.5 pb-3 pt-1 flex flex-col gap-1.5">
                  {mcqChoices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handlePickMcq(choice.id)}
                      className="text-left px-3 py-2 rounded-[10px] border-[1.5px] border-[#e9d5ff] bg-[#faf5ff] hover:bg-[#ede9fe] hover:border-[#c084fc] text-xs font-semibold text-[#4c1d95] transition-colors cursor-pointer"
                    >
                      {choice.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. User Response Bubble + AI Reasoning Response after MCQ Choice */}
        {stage >= 5 && selectedMcq && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex justify-end">
              <div className="relative max-w-[86%]">
                <div
                  style={{
                    background: selectedMcq === "correct" ? "#f0fdf4" : "#fef2f2",
                    border: `1.5px solid ${selectedMcq === "correct" ? "#86efac" : "#fca5a5"}`,
                    borderRadius: "18px 18px 4px 18px",
                    padding: "10px 14px",
                    color: selectedMcq === "correct" ? "#14532d" : "#7f1d1d",
                  }}
                >
                  <div className="text-xs sm:text-[13.5px] font-medium leading-relaxed">
                    {mcqChoices.find((c) => c.id === selectedMcq)?.text}
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      padding: "8px 10px",
                      background: "#f0fdf4",
                      border: "1.5px solid #86efac",
                      borderRadius: 10,
                    }}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#15803d] mb-0.5">
                      {selectedMcq === "correct" ? "Verified Answer:" : "Correct Answer:"}
                    </div>
                    <div className="text-[11.5px] text-[#14532d] leading-snug">
                      Liquid pressure increases with depth, pushing harder near the bottom.
                    </div>
                  </div>
                </div>
                <span
                  aria-label={selectedMcq === "correct" ? "Mastered emoji" : "Needs correction emoji"}
                  style={{
                    position: "absolute",
                    bottom: -8,
                    right: 10,
                    fontSize: 16,
                    background: selectedMcq === "correct" ? "#f0fdf4" : "#fef2f2",
                    borderRadius: "50%",
                    padding: "1px 3px",
                    lineHeight: 1,
                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                  }}
                >
                  {selectedMcq === "correct" ? "😊" : "😢"}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <TutorAvatar />
              <div className="max-w-[85%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] px-3.5 py-2.5 shadow-xs flex items-start justify-between gap-2">
                <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
                  {selectedMcq === "correct"
                    ? "Good reasoning — liquid pressure increases with depth, so deeper water pushes harder against the wall at the bottom."
                    : "Not concrete settling — deeper water creates much higher sideways pressure near the base, so the wall must be thicker there."}
                </span>
                <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
              </div>
            </div>
          </div>
        )}

        {/* 6. Inline Predicted Score Card (Matches Real SessionSummaryCard) */}
        {stage >= 6 && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div
              style={{
                background: "#ffffff",
                border: "1.5px solid #86efac",
                borderRadius: 18,
                padding: 16,
                width: "100%",
                maxWidth: 340,
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              }}
            >
              <div className="text-center mb-3">
                <div className="flex justify-center gap-1 mb-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < 4 ? "fill-amber-400 text-amber-400" : "text-zinc-300"
                      }`}
                    />
                  ))}
                </div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  Predicted Score
                </div>
                <div className="inline-flex items-baseline gap-1.5 bg-[#dcfce7] border-[1.5px] border-[#86efac] rounded-2xl px-5 py-1.5 mb-2">
                  <span className="text-2xl font-black text-[#166534]">
                    {selectedMcq === "wrong" ? "1 / 3" : "2 / 3"}
                  </span>
                  <span className="text-xs font-bold text-[#166534]">Marks</span>
                </div>
                <div>
                  <span className="inline-block bg-[#bbf7d0] text-[#166534] text-[11px] font-bold px-3.5 py-0.5 rounded-full">
                    Good
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 mb-3 text-center">
                <div className="bg-slate-50 rounded-xl py-2">
                  <div className="text-base font-extrabold text-slate-800">3</div>
                  <div className="text-[10px] font-semibold text-slate-400">Total</div>
                </div>
                <div className="bg-[#f0fdf4] rounded-xl py-2">
                  <div className="text-base font-extrabold text-[#166534]">
                    {selectedMcq === "wrong" ? 1 : 2}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">Correct</div>
                </div>
                <div className="bg-[#fef2f2] rounded-xl py-2">
                  <div className="text-base font-extrabold text-[#991b1b]">
                    {selectedMcq === "wrong" ? 2 : 1}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">Wrong</div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs mb-2.5">
                <div className="font-bold text-slate-600">📊 Goal Breakdown</div>
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5">
                    <span className="text-slate-700 font-semibold truncate max-w-[68%]">
                      Goal 1: Pressure &amp; depth
                    </span>
                    <span className="text-green-600 font-bold">100% (2/2)</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full w-full bg-green-500 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5">
                    <span className="text-slate-700 font-semibold truncate max-w-[68%]">
                      Goal 2: Tank height pressure
                    </span>
                    <span className="text-amber-500 font-bold">50% (1/2)</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full w-1/2 bg-amber-400 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 space-y-1">
                <div className="font-bold text-slate-700">⚠️ Common Mistakes</div>
                <div className="pl-2">• Conceptual (1×)</div>
                <div className="font-bold text-slate-700 pt-1">💡 Areas to Improve</div>
                <div className="pl-2">• Height &amp; hydrostatic pressure (50%)</div>
              </div>
            </div>
          </div>
        )}

        {/* 7. Inline Revision Sheet + 🎉 Session Complete Pill (Matches Real ChatCards) */}
        {stage >= 7 && (
          <div className="space-y-3 animate-in fade-in duration-300">
            <div
              style={{
                border: "1.5px solid #cbd5e1",
                borderRadius: 18,
                padding: 16,
                background: "#ffffff",
                maxWidth: 420,
                boxShadow: "0 3px 14px rgba(0,0,0,0.06)",
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  📚 Revision Sheet
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCopiedSheet(true);
                      window.setTimeout(() => setCopiedSheet(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200"
                  >
                    {copiedSheet ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSheet ? "Copied!" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/demo")}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#f5f3ff] border border-[#ddd6fe] text-[#6b40d8]"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>

              <div className="text-sm font-extrabold text-[#1e1b4b] mb-2.5">
                Force and Pressure
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="font-bold text-amber-700 mb-1">🔑 Key Concepts</div>
                  <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-slate-700">
                    <li>Goal 1: Pressure is force acting perpendicular per unit area.</li>
                    <li>Goal 2: Liquid pressure rises with the depth/height of the water column.</li>
                  </ul>
                </div>

                <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg p-2.5">
                  <div className="font-bold text-[#166534] text-[11px] mb-0.5">
                    🚀 Practice Next Time
                  </div>
                  <div className="text-[11.5px] text-[#14532d]">
                    Apply liquid pressure to dams, syringes, and atmospheric pressure in everyday life.
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center pb-1">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-xs font-bold shadow-xs">
                🎉 Session Complete! All learning goals achieved.
              </span>
            </div>
          </div>
        )}

        {/* Typing Indicator */}
        {showTyping && (
          <div className="flex items-end gap-2">
            <TutorAvatar />
            <div className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-purple-200/80 shadow-xs">
              <span className="typing-dot-wave inline-block w-1.5 h-1.5 rounded-full bg-purple-600" style={{ animationDelay: "0ms" }} />
              <span className="typing-dot-wave inline-block w-1.5 h-1.5 rounded-full bg-purple-600" style={{ animationDelay: "180ms" }} />
              <span className="typing-dot-wave inline-block w-1.5 h-1.5 rounded-full bg-purple-600" style={{ animationDelay: "360ms" }} />
            </div>
          </div>
        )}
      </div>

      {/* Footer Bar */}
      <div className="px-4 py-2.5 bg-white border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="text-zinc-500">
          {stage < TOTAL_STAGES ? (
            <button
              type="button"
              onClick={handleAdvanceStep}
              className="inline-flex items-center gap-1 font-semibold text-zinc-800 hover:text-purple-700 transition-colors"
            >
              <span>Next step ({stage}/{TOTAL_STAGES})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span>Predicted score &amp; revision sheet generated in chat</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate("/demo")}
          className="text-purple-700 hover:text-purple-900 font-semibold hover:underline"
        >
          Try live chat →
        </button>
      </div>
    </div>
  );
}
