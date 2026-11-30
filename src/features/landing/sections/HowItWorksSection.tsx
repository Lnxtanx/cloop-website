import {
  BookOpen,
  ClipboardCheck,
  Flag,
  LifeBuoy,
  MessageCircle,
  MessagesSquare,
  RotateCcw,
} from "lucide-react";

const steps = [
  {
    step: "STEP 1",
    title: "Explain it",
    desc: 'Say why it works, in their own words, typed or spoken. "A taller column of water pushes harder."',
  },
  {
    step: "STEP 2",
    title: "Use it somewhere new",
    desc: 'Solve a problem they haven’t seen, with no hint. "Why is a dam wider at the bottom?"',
  },
  {
    step: "STEP 3",
    title: "Recall it later",
    desc: "Answer from memory at the end of the lesson, with no notes and no prompts.",
  },
];

const statusLegend = [
  {
    label: "Mastered on their own",
    classes: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    label: "Done with a hint",
    classes: "bg-amber-50 border-amber-200 text-amber-800",
  },
  {
    label: "Needs practice",
    classes: "bg-rose-50 border-rose-200 text-rose-700",
  },
];

const teachingPhases = [
  {
    step: "01",
    title: "Probe",
    icon: MessageCircle,
    desc: "Opens with an everyday question to surface what the child already thinks.",
  },
  {
    step: "02",
    title: "Theory",
    icon: BookOpen,
    desc: "Teaches the core idea once, with the exam definition and a visual model.",
  },
  {
    step: "03",
    title: "Dialogue",
    icon: MessagesSquare,
    desc: "The child explains and applies it while hints replace direct answers.",
  },
  {
    step: "04",
    title: "Check",
    icon: ClipboardCheck,
    desc: "An exam-style question checks the concept independently, with no help.",
  },
  {
    step: "05",
    title: "Roundup",
    icon: RotateCcw,
    desc: "Every goal is recalled from memory, without notes or prompts.",
  },
  {
    step: "06",
    title: "Wrap",
    icon: Flag,
    desc: "Mastery is recorded, and a revision sheet captures what to revisit.",
  },
];

export const HowItWorksSection = (): JSX.Element => {
  return (
    <section
      id="mastery"
      className="w-full bg-[#FAF8FF] border-b border-zinc-200/80 text-zinc-950 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        {/* Intro Block */}
        <div className="max-w-3xl text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-3">
            Concept mastery
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-zinc-950 tracking-tight leading-[1.12]">
            How Cloop achieves concept mastery without compromising on academic performance
          </h2>
          <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed">
            Every concept comes from your child’s school textbook and is checked the way exams
            check it: in their own words, on problems they haven’t seen, and from memory. A
            concept counts as mastered only when your child completes all three steps without help,
            so mastery and marks rise together.
          </p>
        </div>

        {/* Three Mastery Steps */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-white border border-purple-200/70 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-purple-700">
                  {item.step}
                </p>
                <h3 className="mt-2 text-xl font-bold text-zinc-950">{item.title}</h3>
                <p className="mt-3 text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Recording Legend */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-left sm:flex-row sm:items-center sm:justify-between">
          <span className="text-base font-bold text-zinc-950">Every concept is recorded as</span>
          <div className="flex flex-wrap gap-2">
            {statusLegend.map((item) => (
              <span
                key={item.label}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold sm:text-sm ${item.classes}`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* #lesson: Academic design */}
        <div
          id="lesson"
          className="relative mt-12 overflow-hidden rounded-3xl border border-purple-200/70 bg-white p-6 text-left shadow-xs scroll-mt-20 sm:p-8"
        >
          <div className="max-w-3xl">
            <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-zinc-950 sm:text-3xl">
              Academic design of Cloop
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Every lesson follows the same six-phase teaching arc, owned by Cloop&apos;s teaching
              engine. All textbook content is included in the model alongside this internal
              architecture: the AI writes the words, while the engine controls the phases, hints,
              checks and scoring — so the tutor teaches the child&apos;s own chapter in a straight
              line instead of drifting.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {teachingPhases.map((phase) => (
              <div
                key={phase.step}
                className="group relative bg-white p-4 transition-colors duration-200 hover:bg-[#FAF8FF]"
              >
                <div className="relative flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold leading-none text-zinc-950">
                    {phase.title}
                  </h4>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-200 bg-purple-50 text-purple-700">
                    <phase.icon className="h-4 w-4" />
                  </span>
                </div>

                <p className="relative mt-2 text-xs leading-snug text-zinc-600">{phase.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-100 text-amber-700">
              <LifeBuoy className="h-3.5 w-3.5" />
            </span>
            <p className="text-xs leading-relaxed text-zinc-700 sm:text-sm">
              <span className="font-bold text-zinc-950">
                When a child is stuck, the tutor climbs an assistance ladder:
              </span>{" "}
              a targeted hint → a choice to explain or try again → a micro-step explanation → a
              final recall question. Help can teach, but it never counts as independent mastery.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
