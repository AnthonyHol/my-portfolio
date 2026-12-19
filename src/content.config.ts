import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pages = (name: string) => glob({ base: './src/content/pages', pattern: `*/${name}.json` });

const metric = z.object({ value: z.string(), label: z.string() });

export const illustrations = [
  'report-builder',
  'clickhouse',
  'data-exchange',
  'llm-classification',
  'cicd',
  'accident-detection',
] as const;

const home = defineCollection({
  loader: pages('home'),
  schema: z.object({
    hero: z.object({ title: z.string(), intro: z.string(), location: z.string(), portraitAlt: z.string() }),
    work: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          text: z.string(),
          /** Page key under the language prefix, e.g. "experience" or "case/unified-report-builder". */
          href: z.string(),
          color: z.string().regex(/^#[0-9A-F]{6}$/),
          metric,
          illustration: z.enum(illustrations),
        }),
      )
      .length(6),
    stack: z.object({ groups: z.array(z.object({ name: z.string(), items: z.array(z.string()).min(1) })).length(4) }),
    tools: z.object({
      title: z.string(),
      intro: z.string(),
      items: z.array(z.object({ id: z.string(), title: z.string(), text: z.string(), color: z.string() })).length(6),
    }),
  }),
});

const experience = defineCollection({
  loader: pages('experience'),
  schema: z.object({
    title: z.string(),
    /** Meta description only; not shown on the page. */
    description: z.string(),
    entries: z
      .array(
        z.object({
          /** URL fragment other pages deep-link to. */
          id: z.string().regex(/^[a-z-]+$/),
          period: z.string(),
          company: z.string(),
          role: z.string(),
          summary: z.string(),
          bullets: z.array(z.string()).min(1),
          tech: z.array(z.string()).min(1),
        }),
      )
      .length(6),
  }),
});

const caseStudy = defineCollection({
  loader: pages('case'),
  schema: z.object({
    back: z.string(),
    title: z.string(),
    intro: z.string(),
    meta: z.string(),
    stats: z.array(metric.extend({ value: z.string() })).length(3),
    does: z.object({ title: z.string(), text: z.string(), features: z.array(z.string()).min(1) }),
    did: z.object({ title: z.string(), paragraphs: z.array(z.string()).min(1) }).optional(),
  }),
});

const credential = z.object({ title: z.string(), period: z.string(), org: z.string(), note: z.string() });

const about = defineCollection({
  loader: pages('about'),
  schema: z.object({
    hero: z.object({
      title: z.string(),
      location: z.string(),
      paragraphs: z.array(z.string()).min(1),
      portraitAlt: z.string(),
    }),
    results: z.object({ title: z.string(), items: z.array(z.string()).min(1) }),
    education: z.object({ title: z.string(), items: z.array(credential).min(1) }),
    certifications: z.object({ title: z.string(), items: z.array(credential).min(1) }),
    experienceLink: z.string(),
  }),
});

const projects = defineCollection({
  loader: pages('projects'),
  schema: z.object({
    title: z.string(),
    /** Meta description only; not shown on the page. */
    description: z.string(),
    intro: z.string(),
    project: z.object({
      year: z.string(),
      platform: z.string(),
      name: z.string(),
      text: z.string(),
      stack: z.array(z.string()).min(1),
      caption: z.string(),
      screens: z
        .array(
          z.object({
            id: z.string().regex(/^[a-z-]+$/),
            title: z.string(),
            text: z.string(),
            color: z.string().regex(/^#[0-9A-F]{6}$/),
            image: z.string().regex(/^\/images\/projects\/.+\.webp$/),
            alt: z.string().min(1),
          }),
        )
        .length(5),
    }),
  }),
});

export const collections = { home, experience, caseStudy, about, projects };
