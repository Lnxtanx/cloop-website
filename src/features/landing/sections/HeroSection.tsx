import { useNavigate } from "react-router-dom";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InteractiveLessonDemo } from "../components/InteractiveLessonDemo";

const heroQuestions = [
  {
    num: 1,
    text: "How do I answer a question that goes beyond my textbook but happens around me?",
  },
  {
    num: 2,
    text: "What is wrong with my thinking about this concept?",
  },
  {
    num: 3,
    text: "How can I use this concept to solve problems in my everyday life?",
  },
];

export const HeroSection = (): JSX.Element => {
  const navigate = useNavigate();

  return (
    <section id="top" className="w-full bg-white text-zinc-950 border-b border-zinc-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Headline, Subcopy, 3 Numbered Questions, Black CTAs */}
          <div className="lg:col-span-6 text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-zinc-950 tracking-tight leading-[1.08]">
              The AI tutor that helps your child question an answer
            </h1>

            <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Cloop is a Socratic AI tutor that turns school learning into everyday conversations,
              until your child masters each academic concept and can show the evidence. Along the
              way, they learn to ask three questions that matter in the age of AI.
            </p>

            {/* Three Core Questions */}
            <ol className="mt-7 space-y-3.5">
              {heroQuestions.map((item) => (
                <li key={item.num} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold shrink-0">
                    {item.num}
                  </span>
                  <span className="text-sm sm:text-[15px] text-zinc-800 leading-snug">
                    {item.text}
                  </span>
                </li>
              ))}
            </ol>

            {/* Primary CTA */}
            <Button
              type="button"
              onClick={() => navigate("/signup")}
              className="mt-8 h-12 px-6 bg-black hover:bg-zinc-800 text-white text-sm sm:text-base font-bold rounded-full shadow-sm"
            >
              Try Cloop free for 7 days
            </Button>

            <div className="mt-6 max-w-lg rounded-xl border border-zinc-200 bg-white p-4 shadow-xs">
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
                  <span className="text-sm text-zinc-900 leading-snug">
                    <span className="font-semibold">Curriculum mapped to CBSE and ICSE</span>
                    <span className="text-zinc-500"> · Classes 5–12</span>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock3 className="w-4 h-4 mt-0.5 text-amber-600 shrink-0" />
                  <span className="text-sm text-zinc-600 leading-snug">
                    <span className="font-semibold text-zinc-900">Test prep coming soon</span>
                    <span className="text-zinc-500"> · ICSE, CBSE, IB and IGCSE</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Interactive Socratic Tutor Walkthrough (Science · Maths · Geography) */}
          <div className="lg:col-span-6">
            <InteractiveLessonDemo />
          </div>
        </div>
      </div>
    </section>
  );
};
