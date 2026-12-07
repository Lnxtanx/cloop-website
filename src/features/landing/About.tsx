import { DownloadAppSection } from "./sections/DownloadAppSection";
import { Footer } from "./sections/Footer";
import { SeoHead } from "@/components/seo/SeoHead";
import { Linkedin, Compass, Brain, Target, Award, HelpCircle } from "lucide-react";

export default function About(): JSX.Element {
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-950 flex flex-col justify-between">
      <SeoHead
        title="About Cloop — Building India’s Concept Mastery Infrastructure"
        description="Learn how Cloop helps students master school concepts using Socratic dialogue aligned with NCF 2023, CBSE, and ICSE."
        canonicalPath="/about"
      />
      <div>
        <DownloadAppSection />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 animate-fade-up">
          {/* Hero Header */}
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-3">
              Our mission &amp; philosophy
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-950">
              Building India’s Concept Mastery{" "}
              <span className="underline underline-offset-4 decoration-zinc-400">
                Infrastructure
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed">
              Predicting exam scores based on concept mastery, not memory. Making NCF’s vision for
              India’s education work on the ground.
            </p>
          </div>

          <div className="space-y-12 sm:space-y-16">
            {/* Section 1: About Cloop */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 shadow-xs transition-all text-left">
              <div className="grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-200 bg-purple-50 mb-5">
                    <Brain className="h-6 w-6 text-purple-700" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight leading-tight">
                    About Cloop
                  </h2>
                  <p className="mt-4 text-base sm:text-lg font-semibold text-zinc-950 leading-relaxed">
                    Cloop is not another edtech startup. We are building what NCF envisioned but
                    couldn’t implement; a system that measures understanding, not memory.
                  </p>
                </div>
                <div className="lg:col-span-7 rounded-2xl bg-[#FAFAFC] p-6 border border-zinc-200 text-left">
                  <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed mb-4">
                    We started with a question:{" "}
                    <strong className="font-bold text-zinc-950">
                      What if students could know their exam scores before exam day, based on how
                      well they understand concepts?
                    </strong>
                  </p>
                  <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed mb-4">
                    That led to Cloop, where students explain concepts in their own words through
                    simple conceptual conversations with an AI Tutor.
                  </p>
                  <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed font-medium">
                    Cloop believes that education is not about memory. If you can articulate how
                    something works in real life, you’ve understood it for life.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: How Cloop Aligns to NCF Vision */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 shadow-xs transition-all text-left">
              <div className="max-w-4xl mb-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 mb-5">
                  <Target className="h-6 w-6 text-green-700" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight leading-tight">
                  How Cloop Aligns to NCF Vision
                </h2>
                <p className="mt-4 text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
                  NCF 2023 calls for understanding over memorization, competency-based progression,
                  and formative assessment. On paper, it’s everything education should be. In
                  classrooms, nothing has changed. Teachers still teach to tests. Students still
                  cram. Parents still judge success by marks. This gap is the result of our inability
                  to change—it has nothing to do with lack of products or infrastructure.
                </p>
              </div>

              <p className="text-base font-bold text-zinc-950 mb-5">
                Cloop provides the infrastructure through three NCF-aligned principles:
              </p>

              <div className="grid md:grid-cols-3 gap-5 mb-6">
                {/* Principle 1 */}
                <div className="rounded-2xl bg-green-50/70 p-5 border border-green-100 flex flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center self-start rounded-xl bg-green-200/60">
                    <Compass className="h-5 w-5 text-green-700" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-950">
                    Dialogue Over Definitions
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    Students explain concepts in conversations, not multiple-choice tests. This
                    reveals understanding vs. memorization immediately.
                  </p>
                </div>

                {/* Principle 2 */}
                <div className="rounded-2xl bg-amber-50/70 p-5 border border-amber-100 flex flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center self-start rounded-xl bg-amber-200/60">
                    <HelpCircle className="h-5 w-5 text-amber-700" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-950">
                    Errors as Learning Data
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    When students make mistakes, we classify them - concept gap, procedural error,
                    or calculation slip. Each needs different remediation. This data shows where
                    teaching methods fail.
                  </p>
                </div>

                {/* Principle 3 */}
                <div className="rounded-2xl bg-indigo-50/70 p-5 border border-indigo-100 flex flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center self-start rounded-xl bg-indigo-200/60">
                    <Award className="h-5 w-5 text-indigo-700" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-950">
                    Mastery Over Marks
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    We don’t show “7 out of 10 correct.” We show “15 of 44 concepts mastered.”
                    Students see exactly where they stand and what mastery looks like.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-zinc-50 p-5 border border-zinc-200">
                <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
                  <strong className="font-bold text-zinc-950">The result?</strong> An error dataset
                  that can help NCERT/Publishers see where textbooks fail. Teachers know where
                  methods need changing. Policymakers get evidence, not assumptions. This is NCF’s
                  vision with tools that actually work.
                </p>
              </div>
            </div>

            {/* Section 3: The Cloop Vision for India */}
            <div className="relative overflow-hidden rounded-2xl border border-purple-200/70 bg-[#FAF8FF] p-6 text-left shadow-xs sm:p-8">
              <div className="pointer-events-none absolute inset-0 opacity-25">
                <div className="absolute -left-16 top-4 h-56 w-56 rounded-full bg-purple-200 blur-3xl" />
                <div className="absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-purple-100 blur-3xl" />
              </div>
              <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <span className="inline-block rounded-full border border-purple-200 bg-purple-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-purple-700 mb-5">
                    National Impact
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-zinc-950">
                    The Cloop Vision for India
                  </h2>
                  <p className="mt-4 text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
                    Cloop is building India’s first national concept mastery infrastructure. Every
                    student conversation creates data. Every error reveals a pattern. When this
                    aggregates across millions of students, it becomes a real-time map of how Indian
                    students learn and where they struggle.
                  </p>
                </div>
                <div className="lg:col-span-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                  <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                    Imagine <strong className="font-bold text-zinc-950">NCERT</strong> seeing that
                    60% of Class 9 students misunderstand oxidation-reduction—not from surveys, but
                    from actual learning conversations.
                  </p>
                  <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                    Imagine <strong className="font-bold text-zinc-950">textbook publishers</strong>{" "}
                    knowing which explanations work in Karnataka but confuse students in West
                    Bengal.
                  </p>
                  <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                    Imagine <strong className="font-bold text-zinc-950">teacher training</strong>{" "}
                    focused on the exact concepts where students consistently struggle.
                  </p>
                  <p className="text-sm sm:text-base font-bold text-zinc-950 leading-relaxed pt-4 border-t border-zinc-200">
                    At 1 million students, the error corrections and conversations become the most
                    comprehensive learning dataset in Indian education history. Not theories. Real
                    data from real learning happening every day.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4: Team */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 shadow-xs transition-all text-left">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight leading-tight">
                  Team
                </h2>
                <div className="w-12 h-1 bg-black rounded-full mt-4" />
              </div>

              <div className="grid sm:grid-cols-2 gap-5 max-w-4xl">
                {/* Ninad Card */}
                <div className="group rounded-2xl bg-[#FAFAFC] p-5 border border-zinc-200 flex items-center justify-between transition-all hover:border-purple-200 hover:bg-white">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-bold text-zinc-950 tracking-tight">
                      Ninad Vengurlekar
                    </h3>
                  </div>
                  <a
                    href="https://www.linkedin.com/in/ninad0270"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:border-[#0077b5]/30 hover:bg-[#0077b5]/5 hover:text-[#0077b5]"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                </div>

                {/* Vivek Card */}
                <div className="group rounded-2xl bg-[#FAFAFC] p-5 border border-zinc-200 flex items-center justify-between transition-all hover:border-purple-200 hover:bg-white">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-bold text-zinc-950 tracking-tight">
                      Vivek Yadav
                    </h3>
                  </div>
                  <a
                    href="https://www.linkedin.com/in/lnxtanx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:border-[#0077b5]/30 hover:bg-[#0077b5]/5 hover:text-[#0077b5]"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-t border-zinc-200">
        <Footer />
      </div>
    </div>
  );
}
