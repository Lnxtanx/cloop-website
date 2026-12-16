import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Star,
  Trophy,
  Volume2,
} from "lucide-react";
import { DiffText } from "@/features/chat/components/DiffText";
import {
  HERO_DEMO_SESSIONS,
  type DemoSessionConfig,
  type DemoSubjectKey,
} from "./demoSessionsData";

// Beats:
// 0: empty (AI typing -> 1)
// 1: Tutor opening question
// 2: Student raw reply (before evaluation)
// 3: Student red CorrectionBubble +😢 diff + Correct Answer inset
// 4: Animated visual diagram card + Tutor guided follow-up question
// 5: Student raw self-corrected reply
// 6: Student green Verified Answer +😊
// 7: Tutor confirmation
// 8: Interactive MCQ card
// 9: Student MCQ raw reply
// 10: Student MCQ evaluated bubble
// 11: Tutor MCQ reasoning reply
// 12: Inline Predicted Score card
// 13: Inline Revision Sheet + Session Complete pill
const MAX_BEAT = 13;
const INITIAL_SHOWCASE_BEAT = 4;

const NEXT_MILESTONE: Record<number, number> = {
  0: 1,
  1: 3,
  2: 3,
  3: 4,
  4: 6,
  5: 6,
  6: 7,
  7: 8,
  8: 11,
  9: 11,
  10: 11,
  11: 12,
  12: 13,
};

function TutorAvatar(): JSX.Element {
  return (
    <div
      className="w-[26px] h-[26px] rounded-full shrink-0 flex items-center justify-center text-white text-[10px] font-extrabold mt-0.5 shadow-xs"
      style={{ background: "linear-gradient(135deg, #7c3aed, #9333ea)" }}
    >
      C.
    </div>
  );
}

function TutorBubble({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="flex items-start gap-2.5 animate-in fade-in duration-300">
      <TutorAvatar />
      <div className="max-w-[87%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] px-3.5 py-2.5 shadow-xs flex flex-col gap-2.5">
        {children}
      </div>
    </div>
  );
}

function TutorTextRow({ text }: { text: string }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
        {text}
      </span>
      <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
    </div>
  );
}

interface StudentBubbleProps {
  status: "raw" | "incorrect" | "correct";
  body: ReactNode;
  insetLabel?: string;
  insetBody?: string;
}

function StudentBubble({
  status,
  body,
  insetLabel,
  insetBody,
}: StudentBubbleProps): JSX.Element {
  const palette =
    status === "raw"
      ? {
          bg: "#ffffff",
          border: "#7c3aed",
          text: "#0f172a",
        }
      : status === "incorrect"
      ? {
          bg: "#fef2f2",
          border: "#fca5a5",
          text: "#7f1d1d",
        }
      : {
          bg: "#f0fdf4",
          border: "#86efac",
          text: "#14532d",
        };

  return (
    <div className="flex justify-end animate-in fade-in duration-300">
      <div className="relative max-w-[86%]">
        <div
          style={{
            background: palette.bg,
            border: `1.5px solid ${palette.border}`,
            borderRadius: "18px 18px 4px 18px",
            padding: "10px 14px",
            color: palette.text,
          }}
        >
          <div className="text-xs sm:text-[13.5px] font-medium leading-relaxed">
            {body}
          </div>

          {status !== "raw" && insetLabel && insetBody && (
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
                {insetLabel}
              </div>
              <div className="text-[11.5px] text-[#14532d] leading-snug">
                {insetBody}
              </div>
            </div>
          )}
        </div>

        {status !== "raw" && (
          <span
            aria-label={
              status === "correct" ? "Mastered emoji" : "Needs correction emoji"
            }
            style={{
              position: "absolute",
              bottom: -8,
              right: 10,
              fontSize: 16,
              background: status === "correct" ? "#f0fdf4" : "#fef2f2",
              borderRadius: "50%",
              padding: "1px 3px",
              lineHeight: 1,
              boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
            }}
          >
            {status === "correct" ? "😊" : "😢"}
          </span>
        )}
      </div>
    </div>
  );
}

export function InteractiveLessonDemo(): JSX.Element {
  const navigate = useNavigate();
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  const [activeSubject, setActiveSubject] = useState<DemoSubjectKey>("science");
  const [beat, setBeat] = useState<number>(INITIAL_SHOWCASE_BEAT);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showTyping, setShowTyping] = useState<boolean>(false);
  const [composerTyped, setComposerTyped] = useState<string>("");
  const [composerPressed, setComposerPressed] = useState<boolean>(false);
  const [mcqHighlight, setMcqHighlight] = useState<boolean>(false);
  const [selectedMcq, setSelectedMcq] = useState<"correct" | "wrong" | null>(null);
  const [copiedSheet, setCopiedSheet] = useState<boolean>(false);
  const [animGeneration, setAnimGeneration] = useState<number>(0);

  const session: DemoSessionConfig =
    HERO_DEMO_SESSIONS.find((s) => s.id === activeSubject) || HERO_DEMO_SESSIONS[0];

  const goalsDone =
    selectedMcq === "correct" || beat >= 10 ? 2 : beat >= 6 ? 1 : 0;
  const goalsPct = Math.round((goalsDone / 2) * 100);

  // Scroll only inside the demo chat viewport (never scrolls the browser window)
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [beat, showTyping, selectedMcq, activeSubject]);

  // Auto-play progression matching the 3 Board sessions
  useEffect(() => {
    if (!isPlaying) return;

    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    const typeStudentMessage = (fullText: string, nextBeat: number) => {
      const words = fullText.split(" ");
      let idx = 0;

      const stepWord = () => {
        idx += 1;
        setComposerTyped(words.slice(0, idx).join(" "));
        if (idx < words.length) {
          after(75, stepWord);
        } else {
          after(220, () => {
            setComposerPressed(true);
            after(140, () => {
              setComposerTyped("");
              setComposerPressed(false);
              setBeat(nextBeat);
            });
          });
        }
      };

      after(300, stepWord);
    };

    if (beat >= MAX_BEAT) {
      setIsPlaying(false);
      return;
    }

    if (beat === 0) {
      after(260, () => {
        setShowTyping(true);
        after(580, () => {
          setShowTyping(false);
          setBeat(1);
        });
      });
    } else if (beat === 1) {
      after(850, () => {
        typeStudentMessage(session.misconception.rawStudentText, 2);
      });
    } else if (beat === 2) {
      after(220, () => {
        setShowTyping(true);
        after(760, () => {
          setBeat(3);
        });
      });
    } else if (beat === 3) {
      setShowTyping(true);
      after(900, () => {
        setShowTyping(false);
        setBeat(4);
      });
    } else if (beat === 4) {
      after(2300, () => {
        typeStudentMessage(session.mastery.studentText, 5);
      });
    } else if (beat === 5) {
      after(220, () => {
        setShowTyping(true);
        after(760, () => {
          setBeat(6);
        });
      });
    } else if (beat === 6) {
      setShowTyping(true);
      after(780, () => {
        setShowTyping(false);
        setBeat(7);
      });
    } else if (beat === 7) {
      after(900, () => {
        setShowTyping(true);
        after(560, () => {
          setShowTyping(false);
          setBeat(8);
        });
      });
    } else if (beat === 8) {
      after(1200, () => {
        setMcqHighlight(true);
        after(380, () => {
          setMcqHighlight(false);
          setSelectedMcq((prev) => prev || "correct");
          setBeat(9);
        });
      });
    } else if (beat === 9) {
      after(220, () => {
        setShowTyping(true);
        after(760, () => {
          setBeat(10);
        });
      });
    } else if (beat === 10) {
      setShowTyping(true);
      after(780, () => {
        setShowTyping(false);
        setBeat(11);
      });
    } else {
      const waitMs = beat === 12 ? 1900 : 1250;
      after(waitMs, () => {
        setShowTyping(true);
        after(550, () => {
          setShowTyping(false);
          setBeat((prev) => Math.min(MAX_BEAT, prev + 1));
        });
      });
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [isPlaying, beat, session]);

  const resetPlaybackState = useCallback((startBeat: number, autoplay: boolean) => {
    setComposerTyped("");
    setComposerPressed(false);
    setMcqHighlight(false);
    setSelectedMcq(null);
    setCopiedSheet(false);
    setShowTyping(false);
    setBeat(startBeat);
    setAnimGeneration((g) => g + 1);
    setIsPlaying(autoplay);
  }, []);

  const handleSelectSubject = (subjectId: DemoSubjectKey) => {
    if (subjectId === activeSubject) {
      resetPlaybackState(INITIAL_SHOWCASE_BEAT, true);
      return;
    }
    setActiveSubject(subjectId);
    resetPlaybackState(INITIAL_SHOWCASE_BEAT, true);
  };

  const handleReplay = () => {
    resetPlaybackState(0, true);
  };

  const handleTogglePlay = () => {
    setComposerTyped("");
    setComposerPressed(false);
    setShowTyping(false);
    setIsPlaying((prev) => {
      const nextPlay = !prev;
      if (nextPlay && beat >= MAX_BEAT) {
        setSelectedMcq(null);
        setBeat(0);
        setAnimGeneration((g) => g + 1);
      }
      return nextPlay;
    });
  };

  const handleAdvanceStep = () => {
    setIsPlaying(false);
    setComposerTyped("");
    setComposerPressed(false);
    setShowTyping(false);
    setMcqHighlight(false);

    setBeat((prev) => {
      const next = NEXT_MILESTONE[prev] ?? Math.min(MAX_BEAT, prev + 1);
      if (next >= 9 && !selectedMcq) {
        setSelectedMcq("correct");
      }
      return next;
    });
  };

  const handlePickMcq = (choiceId: "correct" | "wrong") => {
    setIsPlaying(false);
    setComposerTyped("");
    setComposerPressed(false);
    setShowTyping(false);
    setMcqHighlight(false);
    setSelectedMcq(choiceId);
    setBeat((prev) => Math.max(prev, 11));
  };

  const mcqSelected = selectedMcq || "correct";
  const isWrongChoice = mcqSelected === "wrong";

  return (
    <div
      aria-label={`${session.title} interactive lesson demo`}
      className="rounded-2xl border border-purple-200/80 bg-[#f8f7fc] shadow-sm overflow-hidden flex flex-col"
    >
      {/* Top Bar: Active Lesson Title + Restart & Gold Play Button */}
      <div className="px-4 py-2.5 bg-white border-b border-zinc-200/80 flex items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-bold text-zinc-950 truncate">
          {session.title}
        </span>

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

      {/* Subject Switcher (Science · Maths · Geography) + Learning Goals */}
      <div className="bg-white border-b border-[#e9d5ff] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Demo subject sessions"
          className="inline-flex items-center gap-1 rounded-full bg-[#faf5ff] border border-[#e9d5ff] p-0.5"
        >
          {HERO_DEMO_SESSIONS.map((item) => {
            const isActive = item.id === activeSubject;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectSubject(item.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  isActive
                    ? "bg-purple-600 text-white shadow-xs"
                    : "text-[#4c1d95] hover:bg-[#ede9fe]"
                }`}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-full bg-[#f3e8ff] flex items-center justify-center">
            <Trophy className="w-3 h-3 text-[#7e22ce]" />
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-[#1e1b4b]">
            Learning Goals
          </span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#f3e8ff] text-[#6b21a8] border border-[#e9d5ff]">
            {goalsDone} / 2 ({goalsPct}%)
          </span>
        </div>
      </div>

      {/* Single Continuous Chat Timeline */}
      <div
        key={`${session.id}-${animGeneration}`}
        ref={scrollBoxRef}
        className="p-4 h-[410px] sm:h-[430px] overflow-y-auto text-left space-y-4"
      >
        {/* Beat 1: Opening Probe Question */}
        {beat >= 1 && (
          <TutorBubble>
            <TutorTextRow text={session.openingQuestion} />
          </TutorBubble>
        )}

        {/* Beats 2–3: Student Raw Message -> Red CorrectionBubble */}
        {beat >= 2 && (
          <StudentBubble
            status={beat >= 3 ? "incorrect" : "raw"}
            body={
              beat >= 3 ? (
                <DiffText html={session.misconception.diffHtml} />
              ) : (
                session.misconception.rawStudentText
              )
            }
            insetLabel="Correct Answer:"
            insetBody={session.misconception.correctAnswer}
          />
        )}

        {/* Beat 4: Animated Visual Aid Card + Tutor Follow-Up */}
        {beat >= 4 && (
          <TutorBubble>
            <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-slate-100 border-b border-slate-300/80 text-[10.5px] font-bold">
                <span className="text-slate-700 truncate">
                  {session.misconception.visualTitle}
                </span>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold border ${
                    session.misconception.visualType === "correction"
                      ? "bg-red-50 text-red-600 border-red-200"
                      : "bg-blue-50 text-blue-600 border-blue-200"
                  }`}
                >
                  {session.misconception.visualTag}
                </span>
              </div>
              <div className="p-1.5 bg-white">
                {session.misconception.renderVisualSvg()}
              </div>
            </div>
            <TutorTextRow text={session.misconception.aiFollowUp} />
          </TutorBubble>
        )}

        {/* Beats 5–6: Student Self-Corrected Answer */}
        {beat >= 5 && (
          <StudentBubble
            status={beat >= 6 ? "correct" : "raw"}
            body={session.mastery.studentText}
            insetLabel="Verified Answer:"
            insetBody={session.mastery.verifiedAnswer}
          />
        )}

        {/* Beat 7: Tutor Confirmation */}
        {beat >= 7 && (
          <TutorBubble>
            <TutorTextRow text={session.mastery.aiConfirmation} />
          </TutorBubble>
        )}

        {/* Beat 8: Interactive MCQ Card */}
        {beat >= 8 && (
          <div className="flex items-start gap-2.5 animate-in fade-in duration-300">
            <TutorAvatar />
            <div className="w-full max-w-[88%] rounded-[18px] bg-white border-[1.5px] border-[#e9d5ff] overflow-hidden shadow-xs">
              <div className="px-3.5 pt-3 pb-2 flex items-start justify-between gap-2">
                <span className="text-xs sm:text-[13.5px] text-[#1e1b4b] leading-relaxed">
                  {session.mcq.question}
                </span>
                <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1" />
              </div>
              <div className="px-3.5 pb-3 pt-1 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePickMcq("correct")}
                  className={`text-left px-3 py-2 rounded-[10px] border-[1.5px] text-xs font-semibold text-[#4c1d95] transition-all cursor-pointer ${
                    mcqHighlight || beat >= 9
                      ? selectedMcq !== "wrong"
                        ? "bg-[#ede9fe] border-[#7c3aed] ring-2 ring-purple-500/20"
                        : "border-[#e9d5ff] bg-[#faf5ff] hover:bg-[#ede9fe]"
                      : "border-[#e9d5ff] bg-[#faf5ff] hover:bg-[#ede9fe] hover:border-[#c084fc]"
                  }`}
                >
                  {session.mcq.correctText}
                </button>
                <button
                  type="button"
                  onClick={() => handlePickMcq("wrong")}
                  className={`text-left px-3 py-2 rounded-[10px] border-[1.5px] text-xs font-semibold text-[#4c1d95] transition-all cursor-pointer ${
                    selectedMcq === "wrong"
                      ? "bg-red-50 border-red-400 ring-2 ring-red-400/20"
                      : "border-[#e9d5ff] bg-[#faf5ff] hover:bg-[#ede9fe] hover:border-[#c084fc]"
                  }`}
                >
                  {session.mcq.wrongText}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Beats 9–10: Student MCQ Choice Bubble */}
        {beat >= 9 && (
          <StudentBubble
            status={
              beat < 10 ? "raw" : isWrongChoice ? "incorrect" : "correct"
            }
            body={
              isWrongChoice ? session.mcq.wrongText : session.mcq.correctText
            }
            insetLabel={isWrongChoice ? "Correct Answer:" : "Verified Answer:"}
            insetBody={session.mcq.verifiedSummary}
          />
        )}

        {/* Beat 11: Tutor MCQ Reasoning Reply */}
        {beat >= 11 && (
          <TutorBubble>
            <TutorTextRow
              text={
                isWrongChoice
                  ? session.mcq.aiWrongReply
                  : session.mcq.aiCorrectReply
              }
            />
          </TutorBubble>
        )}

        {/* Beat 12: Inline Predicted Score Card */}
        {beat >= 12 && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="bg-white border-[1.5px] border-[#86efac] rounded-[18px] p-4 w-full max-w-[340px] shadow-xs">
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
                    {isWrongChoice
                      ? session.summary.wrongScoreText
                      : session.summary.scoreText}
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
                  <div className="text-base font-extrabold text-slate-800">
                    {session.summary.total}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">
                    Total
                  </div>
                </div>
                <div className="bg-[#f0fdf4] rounded-xl py-2">
                  <div className="text-base font-extrabold text-[#166534]">
                    {isWrongChoice ? 1 : session.summary.correct}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">
                    Correct
                  </div>
                </div>
                <div className="bg-[#fef2f2] rounded-xl py-2">
                  <div className="text-base font-extrabold text-[#991b1b]">
                    {isWrongChoice ? 2 : session.summary.wrong}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">
                    Wrong
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs mb-2.5">
                <div className="font-bold text-slate-600">📊 Goal Breakdown</div>
                {session.summary.goals.map((g) => (
                  <div key={g.name}>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-slate-700 font-semibold truncate max-w-[68%]">
                        {g.name}
                      </span>
                      <span
                        className={`font-bold ${
                          g.amber ? "text-amber-500" : "text-green-600"
                        }`}
                      >
                        {g.score}
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          g.amber ? "bg-amber-400" : "bg-green-500"
                        }`}
                        style={{ width: `${g.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] text-slate-500 space-y-1">
                <div className="font-bold text-slate-700">⚠️ Common Mistakes</div>
                <div className="pl-2">• {session.summary.mistake}</div>
                <div className="font-bold text-slate-700 pt-1">💡 Areas to Improve</div>
                <div className="pl-2">• {session.summary.improve}</div>
              </div>
            </div>
          </div>
        )}

        {/* Beat 13: Inline Revision Sheet + Session Complete Pill */}
        {beat >= 13 && (
          <div className="space-y-3 animate-in fade-in duration-300">
            <div className="border-[1.5px] border-slate-300 rounded-[18px] p-4 bg-white max-w-[420px] shadow-xs">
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
                    {copiedSheet ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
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
                {session.revision.title}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="font-bold text-amber-700 mb-1">
                    🔑 Key Concepts
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-slate-700">
                    {session.revision.concepts.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg p-2.5">
                  <div className="font-bold text-[#166534] text-[11px] mb-0.5">
                    🚀 Practice Next Time
                  </div>
                  <div className="text-[11.5px] text-[#14532d]">
                    {session.revision.practiceNext}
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

        {/* AI Typing Indicator */}
        {showTyping && (
          <div className="flex items-end gap-2">
            <TutorAvatar />
            <div className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-purple-200/80 shadow-xs">
              <span
                className="typing-dot-wave inline-block w-1.5 h-1.5 rounded-full bg-purple-600"
                style={{ animationDelay: "0ms" }}
              />
              <span
                className="typing-dot-wave inline-block w-1.5 h-1.5 rounded-full bg-purple-600"
                style={{ animationDelay: "180ms" }}
              />
              <span
                className="typing-dot-wave inline-block w-1.5 h-1.5 rounded-full bg-purple-600"
                style={{ animationDelay: "360ms" }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Live Student Typing Composer Strip */}
      <div className="px-3 py-2 bg-white border-t border-purple-100 flex items-center gap-2">
        <div
          className={`flex-1 min-h-[34px] px-3.5 py-1.5 rounded-full border text-xs flex items-center transition-colors ${
            composerTyped
              ? "border-purple-600 bg-[#faf5ff] text-zinc-900 font-medium"
              : "border-purple-200 bg-[#faf5ff] text-zinc-400"
          }`}
        >
          {composerTyped ? (
            <span className="truncate">
              {composerTyped}
              <span className="cloop-composer-cursor" />
            </span>
          ) : (
            <span>Type your answer...</span>
          )}
        </div>
        <div
          aria-hidden="true"
          className="w-8 h-8 rounded-full bg-[#f3e8ff] text-[#7e22ce] flex items-center justify-center shrink-0"
        >
          <Mic className="w-3.5 h-3.5" />
        </div>
        <div
          aria-hidden="true"
          className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 transition-transform ${
            composerTyped ? "opacity-100 shadow-xs" : "opacity-45"
          } ${composerPressed ? "scale-90" : ""}`}
          style={{ background: "linear-gradient(135deg, #7c3aed, #9333ea)" }}
        >
          <Send className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Footer Bar */}
      <div className="px-4 py-2 bg-white border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="text-zinc-500">
          {beat < MAX_BEAT ? (
            <button
              type="button"
              onClick={handleAdvanceStep}
              className="inline-flex items-center gap-1 font-semibold text-zinc-800 hover:text-purple-700 transition-colors"
            >
              <span>
                Next step ({beat}/{MAX_BEAT})
              </span>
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
