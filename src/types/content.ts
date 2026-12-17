export type DataState = "live" | "cached" | "sample" | "unavailable";
export type PersonnelGroup = "executive" | "chairs" | "academic" | "support";
export type PersonnelRecord = {
  id: string;
  group: PersonnelGroup;
  section: string | null;
  name: string;
  details: string[];
  email: string | null;
  source: string;
  sourceImage: string | null;
  image: string | null;
};
export type ContentResult<T> = {
  state: DataState;
  items: T[];
  source: string;
  checkedAt: string | null;
  message: string | null;
};
export type NewsItem = {
  versions?: Record<string, { title: string; excerpt: string; html?: string }>;
  id: number;
  title: string;
  excerpt: string;
  slug: string;
  url: string;
  date: string;
  categories: { id: number; name: string }[];
  image: { url: string; alt: string } | null;
};
export type Program = {
  id: string;
  name: string;
  level: "bachelor" | "master" | "doctoral";
  year: number;
  admissionStatus: "unknown";
  url: string;
  pdfUrl: string | null;
};
export type ProgramDocument = {
  viewerUrl: string;
  pdfUrl: string | null;
  title: string;
  status: "checked" | "review-required";
  note: string | null;
  checkedAt: string;
  bytes: number;
};
export type ProgramDetails = Program & {
  englishName?: string | null;
  degree?: string | null;
  duration?: string | null;
  credits?: number | null;
  eligibility?: string | null;
  contact?: string | null;
  slug: string;
  overview: string | null;
  overviewPage: number | null;
  careerPaths: string[] | null;
  careersPage: number | null;
  document: ProgramDocument | null;
};
export type NewsCategory = {
  id: number;
  name: string;
  slug: string;
  count: number | null;
};
export type NewsQuery = { page: number; category: number | null; q: string };
export type NewsPage = ContentResult<NewsItem> & {
  pagination: {
    page: number;
    perPage: number;
    totalItems: number | null;
    totalPages: number | null;
  };
  outOfRange: boolean;
};
export type ResearchItem = {
  id: string;
  title: string;
  year: number | null;
  indexLabel: string | null;
  journal: string | null;
  url: string;
};
export type ResearchQuery = {
  q: string;
  year: string;
  index: string;
  page: number;
};
export type ResearchPage = ContentResult<ResearchItem> & {
  filters: { years: number[]; indexes: { value: string; label: string }[] };
  page: number;
  pages: number[];
  outOfRange: boolean;
};
export type SmartService = {
  id: string;
  name: string;
  description: string;
  url: string;
  access: "portal";
};
// No non-empty TQF document schema/publication permission is confirmed yet.
export type PublicTqfResult = ContentResult<never>;
export type SiteConfig = {
  name: string;
  university: string;
  locale: "th-TH";
  timeZone: "Asia/Bangkok";
  admissionUrl: string;
  smartUrl: string;
};
