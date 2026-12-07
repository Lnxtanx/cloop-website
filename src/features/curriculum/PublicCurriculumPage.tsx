import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, Layers, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LandingNavbar } from "@/features/landing/sections/DownloadAppSection";
import { Footer } from "@/features/landing/sections/Footer";
import { SeoHead, toAbsoluteSiteUrl } from "@/components/seo/SeoHead";
import {
  fetchBoardCurriculum,
  fetchChapterCurriculum,
  fetchGradeCurriculum,
  fetchPublicCatalog,
  fetchSubjectCurriculum,
  PublicBoardResponse,
  PublicCatalogResponse,
  PublicChapterDetailResponse,
  PublicGradeResponse,
  PublicSubjectResponse,
} from "@/lib/api/publicCurriculum";

type ViewData =
  | { mode: "index"; data: PublicCatalogResponse }
  | { mode: "board"; data: PublicBoardResponse }
  | { mode: "grade"; data: PublicGradeResponse }
  | { mode: "subject"; data: PublicSubjectResponse }
  | { mode: "chapter"; data: PublicChapterDetailResponse };

function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteSiteUrl(item.path),
    })),
  };
}

export default function PublicCurriculumPage(): JSX.Element {
  const { boardSlug, gradeSlug, subjectSlug, chapterSlug } = useParams();
  const [view, setView] = useState<ViewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canonicalPath = useMemo(() => {
    const parts = ["/curriculum", boardSlug, gradeSlug, subjectSlug, chapterSlug].filter(Boolean);
    return parts.join("/");
  }, [boardSlug, gradeSlug, subjectSlug, chapterSlug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        let next: ViewData;
        if (boardSlug && gradeSlug && subjectSlug && chapterSlug) {
          next = {
            mode: "chapter",
            data: await fetchChapterCurriculum(boardSlug, gradeSlug, subjectSlug, chapterSlug),
          };
        } else if (boardSlug && gradeSlug && subjectSlug) {
          next = {
            mode: "subject",
            data: await fetchSubjectCurriculum(boardSlug, gradeSlug, subjectSlug),
          };
        } else if (boardSlug && gradeSlug) {
          next = {
            mode: "grade",
            data: await fetchGradeCurriculum(boardSlug, gradeSlug),
          };
        } else if (boardSlug) {
          next = {
            mode: "board",
            data: await fetchBoardCurriculum(boardSlug),
          };
        } else {
          next = {
            mode: "index",
            data: await fetchPublicCatalog(),
          };
        }
        if (active) setView(next);
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load curriculum syllabus.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [boardSlug, gradeSlug, subjectSlug, chapterSlug]);

  const seoMeta = useMemo(() => {
    if (!view) {
      return {
        title: "CBSE & ICSE School Curriculum & Chapter Study Guides — Cloop",
        description:
          "Browse Cloop's Socratic AI tutoring syllabus across CBSE, ICSE, IB, and IGCSE classes, subjects, and chapters.",
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Curriculum", path: "/curriculum" },
        ],
      };
    }

    if (view.mode === "chapter") {
      const { board, grade, subject, chapter } = view.data;
      const crumbs = [
        { name: "Home", path: "/" },
        { name: "Curriculum", path: "/curriculum" },
        { name: board.short_name, path: `/curriculum/${board.slug}` },
        { name: grade, path: `/curriculum/${board.slug}/${view.data.grade_slug}` },
        { name: subject.name, path: subject.url },
        { name: chapter.title, path: canonicalPath },
      ];
      return {
        title: `${board.short_name} ${grade} ${subject.name}: ${chapter.title} — Study Guide | Cloop`,
        description:
          chapter.summary ||
          `Master ${chapter.title} (${board.short_name} ${grade} ${subject.name}) with guided Socratic concepts, key learning goals, and interactive AI practice on Cloop.`,
        breadcrumbs: crumbs,
        extraSchema: {
          "@type": "Course",
          name: `${board.short_name} ${grade} ${subject.name} — ${chapter.title}`,
          description:
            chapter.summary ||
            `Interactive Socratic tutoring for ${chapter.title} in ${board.short_name} ${grade} ${subject.name}.`,
          provider: {
            "@type": "EducationalOrganization",
            name: "Cloop",
            sameAs: toAbsoluteSiteUrl("/"),
          },
        },
      };
    }

    if (view.mode === "subject") {
      const { board, grade, subject } = view.data;
      return {
        title: `${board.short_name} ${grade} ${subject.name} Chapters & Syllabus | Cloop`,
        description: `Explore all ${subject.chapters.length} chapters in ${board.short_name} ${grade} ${subject.name} and practice concept mastery with Cloop AI Tutor.`,
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Curriculum", path: "/curriculum" },
          { name: board.short_name, path: `/curriculum/${board.slug}` },
          { name: grade, path: `/curriculum/${board.slug}/${view.data.grade_slug}` },
          { name: subject.name, path: subject.url },
        ],
      };
    }

    if (view.mode === "grade") {
      const { board, grade, subjects } = view.data;
      return {
        title: `${board.short_name} ${grade} Subjects & Chapters — AI Study Hub | Cloop`,
        description: `Explore ${subjects.length} subjects mapped to ${board.name} ${grade}. Practice concept understanding step by step with Cloop.`,
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Curriculum", path: "/curriculum" },
          { name: board.short_name, path: `/curriculum/${board.slug}` },
          { name: grade, path: canonicalPath },
        ],
      };
    }

    if (view.mode === "board") {
      const { board } = view.data;
      return {
        title: `${board.short_name} Curriculum (Classes 5–10) — Subjects & Chapters | Cloop`,
        description: `Browse ${board.chapter_count}+ chapters across ${board.subject_count} subjects for ${board.name} with Cloop's Socratic AI tutor.`,
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Curriculum", path: "/curriculum" },
          { name: board.short_name, path: board.url },
        ],
      };
    }

    return {
      title: "CBSE & ICSE Curriculum Explorer — Classes 5–10 | Cloop",
      description: `Explore ${view.data.stats.chapters}+ mapped chapters across ${view.data.stats.boards} school boards on Cloop.`,
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Curriculum", path: "/curriculum" },
      ],
    };
  }, [view, canonicalPath]);

  const structuredData = useMemo(() => {
    const graph: Array<Record<string, unknown>> = [buildBreadcrumbSchema(seoMeta.breadcrumbs)];
    if ("extraSchema" in seoMeta && seoMeta.extraSchema) {
      graph.push(seoMeta.extraSchema);
    }
    return {
      "@context": "https://schema.org",
      "@graph": graph,
    };
  }, [seoMeta]);

  return (
    <div className="min-h-screen bg-white text-zinc-950 flex flex-col font-['Inter',system-ui,sans-serif]">
      <SeoHead
        title={seoMeta.title}
        description={seoMeta.description}
        canonicalPath={canonicalPath}
        structuredData={structuredData}
        noindex={Boolean(error)}
      />

      <LandingNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb trail */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 mb-6">
          {seoMeta.breadcrumbs.map((crumb, idx) => (
            <span key={crumb.path} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
              {idx === seoMeta.breadcrumbs.length - 1 ? (
                <span className="font-semibold text-zinc-900">{crumb.name}</span>
              ) : (
                <Link to={crumb.path} className="hover:text-purple-700 transition-colors">
                  {crumb.name}
                </Link>
              )}
            </span>
          ))}
        </nav>

        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">Loading syllabus...</div>
        ) : error || !view ? (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center max-w-lg mx-auto my-8">
            <h1 className="text-xl font-bold text-zinc-900 mb-2">Curriculum page unavailable</h1>
            <p className="text-sm text-zinc-600 mb-5">{error || "We couldn't find that syllabus page."}</p>
            <Link to="/curriculum">
              <Button className="bg-black text-white hover:bg-zinc-800 rounded-full px-5">
                Browse all boards &amp; subjects
              </Button>
            </Link>
          </div>
        ) : view.mode === "index" ? (
          <div className="space-y-10">
            <header className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-2">
                Curriculum Directory
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                CBSE, ICSE, IB &amp; IGCSE Concept Mastery Syllabus
              </h1>
              <p className="mt-3 text-base text-zinc-600 leading-relaxed">
                Explore {view.data.stats.chapters.toLocaleString()}+ structured chapters across{" "}
                {view.data.stats.subjects} subjects. Start a Socratic tutoring session on any chapter
                in minutes.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {view.data.boards.map((b) => (
                <section
                  key={b.slug}
                  className="rounded-2xl border border-zinc-200 p-6 hover:border-zinc-400 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        {b.short_name}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {b.subject_count} subjects · {b.chapter_count} chapters
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-zinc-950">{b.name}</h2>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {b.grades.map((g) => (
                        <Link
                          key={g.grade_slug}
                          to={g.url}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-black hover:text-white hover:border-black transition-colors"
                        >
                          {g.grade}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-100">
                    <Link
                      to={b.url}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-purple-700"
                    >
                      Explore {b.short_name} curriculum <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : view.mode === "board" ? (
          <div className="space-y-8">
            <header className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-2">
                {view.data.board.short_name} Syllabus
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                {view.data.board.name}
              </h1>
              <p className="mt-3 text-base text-zinc-600">
                {view.data.board.subject_count} subjects and {view.data.board.chapter_count} chapters
                mapped for Socratic practice.
              </p>
            </header>

            <div className="space-y-6">
              {view.data.board.grades.map((g) => (
                <section key={g.grade_slug} className="rounded-2xl border border-zinc-200 p-6">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="text-xl font-bold text-zinc-950">
                      <Link to={g.url} className="hover:text-purple-700">
                        {view.data.board.short_name} {g.grade}
                      </Link>
                    </h2>
                    <Link to={g.url} className="text-xs font-semibold text-purple-700 hover:underline">
                      View class syllabus
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {g.subjects.map((s) => (
                      <Link
                        key={s.id}
                        to={s.url}
                        className="rounded-xl border border-zinc-200 p-4 hover:border-black transition-colors flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-semibold text-zinc-900 text-sm">{s.name}</div>
                          <div className="text-xs text-zinc-500 mt-0.5">{s.chapter_count} chapters</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : view.mode === "grade" ? (
          <div className="space-y-8">
            <header className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-2">
                {view.data.board.name}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                {view.data.board.short_name} {view.data.grade} Subjects &amp; Chapters
              </h1>
              <p className="mt-3 text-base text-zinc-600">
                Choose a subject below to browse its chapters and practice concept mastery with Cloop.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {view.data.subjects.map((subj) => (
                <section key={subj.id} className="rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-xl font-bold text-zinc-950">{subj.name}</h2>
                      <span className="text-xs font-medium text-zinc-500">
                        {subj.chapter_count} chapters
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-sm text-zinc-700">
                      {(subj.chapters || []).slice(0, 6).map((ch) => (
                        <li key={ch.id}>
                          <Link to={ch.url} className="hover:text-purple-700 hover:underline flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{ch.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-5 pt-4 border-t border-zinc-100">
                    <Link
                      to={subj.url}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-purple-700"
                    >
                      See all {subj.chapter_count} chapters <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : view.mode === "subject" ? (
          <div className="space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-2">
                  {view.data.board.short_name} · {view.data.grade}
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                  {view.data.board.short_name} {view.data.grade} {view.data.subject.name}
                </h1>
                <p className="mt-2 text-base text-zinc-600">
                  {view.data.subject.chapters.length} chapters aligned to your school syllabus.
                </p>
              </div>
              <Link to="/signup">
                <Button className="bg-black hover:bg-zinc-800 text-white rounded-full px-6 h-11 font-bold">
                  <Sparkles className="w-4 h-4 mr-2" /> Practice free (₹15 credit)
                </Button>
              </Link>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {view.data.subject.chapters.map((ch, idx) => (
                <Link
                  key={ch.id}
                  to={ch.url}
                  className="rounded-xl border border-zinc-200 p-4 hover:border-black transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                      Chapter {ch.order || idx + 1}
                    </div>
                    <h2 className="text-base font-bold text-zinc-900 mt-1">{ch.title}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600">
                    Open study guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          /* Chapter Study Guide View (Main Programmatic SEO Landing Page) */
          <article className="space-y-8">
            <header className="rounded-2xl border border-zinc-200 bg-[#FAFAFC] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-2">
                  {view.data.board.short_name} · {view.data.grade} · {view.data.subject.name}
                </p>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                  {view.data.chapter.title}
                </h1>
                {view.data.chapter.summary && (
                  <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
                    {view.data.chapter.summary}
                  </p>
                )}
              </div>
              <div className="shrink-0">
                <Link to="/signup">
                  <Button className="bg-black hover:bg-zinc-800 text-white rounded-full px-6 h-12 font-bold w-full sm:w-auto">
                    <Sparkles className="w-4 h-4 mr-2" /> Start interactive tutoring
                  </Button>
                </Link>
                <p className="text-[11px] text-zinc-500 mt-2 text-center">
                  ₹15 free starter credit · Pay-as-you-go from ₹5
                </p>
              </div>
            </header>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-zinc-950 flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-700" /> Key Topics &amp; Concept Mastery Goals
              </h2>

              {view.data.chapter.topics.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 p-6 text-sm text-zinc-600">
                  This chapter is ready for interactive Socratic Q&amp;A and practice inside Cloop.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {view.data.chapter.topics.map((topic, idx) => (
                    <div key={topic.id} className="rounded-xl border border-zinc-200 p-5 bg-white">
                      <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                        Topic {topic.order || idx + 1}
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 mt-1">{topic.title}</h3>
                      {topic.goals.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {topic.goals.map((g) => (
                            <li key={g.id} className="flex items-start gap-2 text-xs text-zinc-600">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{g.description || g.title}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Socratic Practice Preview */}
            <section className="rounded-2xl border border-purple-200/80 bg-[#FAF8FF] p-6">
              <h2 className="text-lg font-bold text-zinc-950 mb-3">
                How Cloop helps you master “{view.data.chapter.title}”
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-zinc-700">
                <div className="rounded-xl bg-white border border-purple-100 p-4">
                  <div className="font-bold text-purple-700 mb-1">1. Explain it simply</div>
                  <p className="text-xs text-zinc-600">
                    Cloop asks you to explain the core idea in your own words instead of memorizing definitions.
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-purple-100 p-4">
                  <div className="font-bold text-purple-700 mb-1">2. Catch misconceptions</div>
                  <p className="text-xs text-zinc-600">
                    Targeted follow-up hints pinpoint what’s missing in your reasoning step by step.
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-purple-100 p-4">
                  <div className="font-bold text-purple-700 mb-1">3. Apply to real life</div>
                  <p className="text-xs text-zinc-600">
                    Solve unseen exam-style questions built directly around your {view.data.board.short_name} syllabus.
                  </p>
                </div>
              </div>
            </section>

            {/* Prev / Next Chapter Navigation */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-zinc-200">
              {view.data.navigation.prev ? (
                <Link
                  to={view.data.navigation.prev.url}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 hover:text-black"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous: {view.data.navigation.prev.title}
                </Link>
              ) : (
                <Link
                  to={view.data.subject.url}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 hover:text-black"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to {view.data.subject.name}
                </Link>
              )}

              {view.data.navigation.next && (
                <Link
                  to={view.data.navigation.next.url}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-900 hover:text-purple-700 sm:ml-auto"
                >
                  Next: {view.data.navigation.next.title} <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </article>
        )}
      </main>

      <div className="bg-white border-t border-zinc-200">
        <Footer />
      </div>
    </div>
  );
}
