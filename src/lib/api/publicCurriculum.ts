const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.cloopapp.com";

export interface PublicSubjectSummary {
  id: number;
  name: string;
  slug: string;
  url: string;
  chapter_count: number;
  chapters?: PublicChapterLink[];
}

export interface PublicChapterLink {
  id: number;
  title: string;
  order: number;
  slug: string;
  url: string;
  lastmod?: string;
}

export interface PublicBoardGrade {
  grade: string;
  grade_slug: string;
  grade_number: number;
  url: string;
  subjects: PublicSubjectSummary[];
}

export interface PublicBoard {
  slug: string;
  short_name: string;
  name: string;
  url: string;
  subject_count: number;
  chapter_count: number;
  grades: PublicBoardGrade[];
}

export interface PublicCatalogResponse {
  boards: PublicBoard[];
  grades: string[];
  stats: {
    boards: number;
    subjects: number;
    chapters: number;
  };
}

export interface PublicBoardResponse {
  board: PublicBoard;
  stats: PublicCatalogResponse["stats"];
}

export interface PublicGradeResponse {
  board: { slug: string; short_name: string; name: string };
  grade: string;
  grade_slug: string;
  subjects: PublicSubjectSummary[];
}

export interface PublicSubjectResponse {
  board: { slug: string; short_name: string; name: string };
  grade: string;
  grade_slug: string;
  subject: {
    id: number;
    name: string;
    slug: string;
    url: string;
    chapters: PublicChapterLink[];
  };
  sibling_subjects: PublicSubjectSummary[];
}

export interface PublicChapterDetailResponse {
  board: { slug: string; short_name: string; name: string };
  grade: string;
  grade_slug: string;
  subject: {
    id: number;
    name: string;
    slug: string;
    url: string;
  };
  chapter: {
    id: number;
    title: string;
    slug: string;
    order: number;
    summary: string;
    topics: Array<{
      id: number;
      title: string;
      order: number;
      goals: Array<{
        id: number;
        title: string;
        description: string;
      }>;
    }>;
  };
  navigation: {
    prev: PublicChapterLink | null;
    next: PublicChapterLink | null;
  };
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`Unable to load curriculum (${res.status})`);
  }
  return res.json();
}

export function fetchPublicCatalog(): Promise<PublicCatalogResponse> {
  return fetchJson<PublicCatalogResponse>("/api/public/curriculum");
}

export function fetchBoardCurriculum(boardSlug: string): Promise<PublicBoardResponse> {
  return fetchJson<PublicBoardResponse>(`/api/public/curriculum/${encodeURIComponent(boardSlug)}`);
}

export function fetchGradeCurriculum(boardSlug: string, gradeSlug: string): Promise<PublicGradeResponse> {
  return fetchJson<PublicGradeResponse>(
    `/api/public/curriculum/${encodeURIComponent(boardSlug)}/${encodeURIComponent(gradeSlug)}`
  );
}

export function fetchSubjectCurriculum(
  boardSlug: string,
  gradeSlug: string,
  subjectSlug: string
): Promise<PublicSubjectResponse> {
  return fetchJson<PublicSubjectResponse>(
    `/api/public/curriculum/${encodeURIComponent(boardSlug)}/${encodeURIComponent(gradeSlug)}/${encodeURIComponent(
      subjectSlug
    )}`
  );
}

export function fetchChapterCurriculum(
  boardSlug: string,
  gradeSlug: string,
  subjectSlug: string,
  chapterSlug: string
): Promise<PublicChapterDetailResponse> {
  return fetchJson<PublicChapterDetailResponse>(
    `/api/public/curriculum/${encodeURIComponent(boardSlug)}/${encodeURIComponent(gradeSlug)}/${encodeURIComponent(
      subjectSlug
    )}/${encodeURIComponent(chapterSlug)}`
  );
}
