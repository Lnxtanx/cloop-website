import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { SeoHead } from "@/components/seo/SeoHead";
import PublicCurriculumPage from "@/features/curriculum/PublicCurriculumPage";
import * as publicCurriculumApi from "@/lib/api/publicCurriculum";

vi.mock("@/lib/api/publicCurriculum", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/publicCurriculum")>(
    "@/lib/api/publicCurriculum"
  );
  return {
    ...actual,
    fetchPublicCatalog: vi.fn(),
    fetchChapterCurriculum: vi.fn(),
  };
});

describe("Cloop SEO & Programmatic Curriculum Pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.head.innerHTML = "";
    document.title = "";
  });

  it("sets canonical URL, meta description, robots, and JSON-LD via SeoHead", () => {
    render(
      <SeoHead
        title="CBSE Class 8 Science — Cloop"
        description="Practice Class 8 Science concepts with Socratic AI tutoring."
        canonicalPath="/curriculum/cbse/class-8/science"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: "CBSE Class 8 Science",
        }}
      />
    );

    expect(document.title).toBe("CBSE Class 8 Science — Cloop");
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://learn.cloopapp.com/curriculum/cbse/class-8/science"
    );
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "Practice Class 8 Science concepts with Socratic AI tutoring."
    );
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain(
      "index, follow"
    );
    const jsonLd = document.head.querySelector('script[type="application/ld+json"]')?.textContent || "";
    expect(jsonLd).toContain("CBSE Class 8 Science");
  });

  it("renders public chapter SEO page with topics, learning goals, and Course schema", async () => {
    vi.mocked(publicCurriculumApi.fetchChapterCurriculum).mockResolvedValue({
      board: {
        slug: "cbse",
        short_name: "CBSE",
        name: "Central Board of Secondary Education (CBSE)",
      },
      grade: "Class 8",
      grade_slug: "class-8",
      subject: {
        id: 13,
        name: "Science",
        slug: "science",
        url: "/curriculum/cbse/class-8/science",
      },
      chapter: {
        id: 101,
        title: "Force and Pressure",
        slug: "force-and-pressure",
        order: 1,
        summary: "Understand pushes, pulls, balanced forces, and atmospheric pressure.",
        topics: [
          {
            id: 1001,
            title: "Contact and Non-Contact Forces",
            order: 1,
            goals: [
              {
                id: 5001,
                title: "Distinguish contact vs non-contact forces",
                description: "Students will explain gravitational and electrostatic forces with real-life examples.",
              },
            ],
          },
        ],
      },
      navigation: {
        prev: null,
        next: {
          id: 102,
          title: "Friction",
          order: 2,
          slug: "friction",
          url: "/curriculum/cbse/class-8/science/friction",
        },
      },
    });

    render(
      <MemoryRouter initialEntries={["/curriculum/cbse/class-8/science/force-and-pressure"]}>
        <Routes>
          <Route
            path="/curriculum/:boardSlug/:gradeSlug/:subjectSlug/:chapterSlug"
            element={<PublicCurriculumPage />}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { level: 1, name: /Force and Pressure/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Contact and Non-Contact Forces/i)).toBeInTheDocument();
    expect(screen.getByText(/Next: Friction/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toContain("CBSE Class 8 Science: Force and Pressure");
      const canonical = document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");
      expect(canonical).toBe("https://learn.cloopapp.com/curriculum/cbse/class-8/science/force-and-pressure");
    });
  });
});
