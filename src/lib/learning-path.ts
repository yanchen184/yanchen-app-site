/**
 * 學習路線（/learn/）：src/data/curriculum.json 的單元與順序，配上已發布的文章。
 *
 * 未發布的文章不會出現；課號、課數、分鐘數都在 build 時計算。
 */
import curriculum from '../data/curriculum.json';
import { getListedPosts } from './firestore';

export type HandsOn = 'full' | 'partial' | 'read';

interface LessonSource {
  slug: string;
  title: string;
  learn: string;
  level: number;
  handsOn: string;
  needsGpu?: boolean;
  /** 併入這一課的其他文章 slug。 */
  also?: string[];
}

export interface Lesson {
  slug: string;
  title: string;
  learn: string;
  level: 1 | 2 | 3;
  handsOn: HandsOn;
  needsGpu: boolean;
  also: readonly string[];
  /** 單元內的課號，從 1 開始。 */
  no: number;
  minutes: number;
  startHere: boolean;
}

export interface Unit {
  no: number;
  slug: string;
  name: string;
  line: string;
  seoTitle: string;
  seoDescription: string;
  intro: readonly string[];
  lessons: readonly Lesson[];
  minutes: number;
}

export interface LearningPath {
  units: readonly Unit[];
  stages: readonly { name: string; why: string; units: readonly Unit[] }[];
  startHere: readonly { lesson: Lesson; unit: Unit; reason: string }[];
  lessonCount: number;
  minutes: number;
}

export interface LessonPosition {
  unit: Unit;
  lesson: Lesson;
  /** 文章是併入這一課的 also，而不是主課。 */
  merged: boolean;
  prev?: Lesson;
  next?: Lesson;
}

export const LEVEL_LABEL = { 1: '入門', 2: '進階', 3: '深入' } as const;
export const HANDS_ON_LABEL: Record<HandsOn, string> = {
  full: '可以動手',
  partial: '部分可以動手',
  read: '閱讀',
};

const sumMinutes = (items: readonly { minutes: number }[]): number =>
  items.reduce((sum, item) => sum + item.minutes, 0);

function warnUnmapped(slugs: readonly string[]): void {
  const known = new Set([
    ...curriculum.units.flatMap((u) =>
      (u.lessons as LessonSource[]).flatMap((l) => [l.slug, ...(l.also ?? [])]),
    ),
    ...curriculum.notInPath,
  ]);
  const missing = slugs.filter((slug) => !known.has(slug));
  if (missing.length > 0) {
    console.warn(`[learn] ${missing.length} 篇已發布文章還沒掛進學習路線：${missing.join(', ')}`);
  }
}

async function buildPath(): Promise<LearningPath> {
  const posts = await getListedPosts();
  const minutesBySlug = new Map(posts.map((p) => [p.slug, p.readingTime]));
  const startSlugs = new Set(curriculum.startHere.map((s) => s.slug));
  warnUnmapped(posts.map((p) => p.slug));

  const units: Unit[] = curriculum.units.map((source, index) => {
    const lessons = (source.lessons as LessonSource[])
      .filter((l) => minutesBySlug.has(l.slug))
      .map(
        (l, i): Lesson => ({
          slug: l.slug,
          title: l.title,
          learn: l.learn,
          level: l.level as Lesson['level'],
          handsOn: l.handsOn as HandsOn,
          needsGpu: l.needsGpu ?? false,
          also: l.also ?? [],
          no: i + 1,
          minutes: minutesBySlug.get(l.slug)!,
          startHere: startSlugs.has(l.slug),
        }),
      );
    return { ...source, no: index + 1, lessons, minutes: sumMinutes(lessons) };
  });

  const unitBySlug = new Map(units.map((u) => [u.slug, u]));
  return {
    units,
    stages: curriculum.stages.map((stage) => ({
      ...stage,
      units: stage.units.map((slug) => unitBySlug.get(slug)!),
    })),
    startHere: curriculum.startHere.flatMap(({ slug, reason }) => {
      const unit = units.find((u) => u.lessons.some((l) => l.slug === slug));
      const lesson = unit?.lessons.find((l) => l.slug === slug);
      return unit && lesson ? [{ unit, lesson, reason }] : [];
    }),
    lessonCount: units.reduce((sum, u) => sum + u.lessons.length, 0),
    minutes: sumMinutes(units),
  };
}

let pathPromise: Promise<LearningPath> | null = null;

export function getLearningPath(): Promise<LearningPath> {
  pathPromise ??= buildPath();
  return pathPromise;
}

/** 文章在學習路線的位置；沒有掛進路線時回傳 undefined。 */
export async function findLesson(slug: string): Promise<LessonPosition | undefined> {
  const { units } = await getLearningPath();
  for (const unit of units) {
    const index = unit.lessons.findIndex((l) => l.slug === slug || l.also.includes(slug));
    if (index === -1) continue;
    const lesson = unit.lessons[index]!;
    return {
      unit,
      lesson,
      merged: lesson.slug !== slug,
      prev: unit.lessons[index - 1],
      next: unit.lessons[index + 1],
    };
  }
  return undefined;
}
