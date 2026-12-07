import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const features = z.object({
  lesson: z.boolean(),
  quiz: z.boolean(),
  coding: z.boolean(),
  lab: z.boolean()
});

const skills = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/skills" }),
  schema: z.object({
    row: z.number().int().positive(),
    slug: z.string().min(1),
    title: z.string().min(1),
    category: z.string().min(1),
    level: z.string().min(1),
    phase: z.number().int().min(0).max(6),
    reference: z.string().min(1),
    explanation: z.string().min(1),
    example: z.string(),
    lessonId: z.string().nullable(),
    features
  })
});

const blocks = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/blocks" }),
  schema: z.object({
    row: z.number().int().positive(),
    title: z.string().min(1),
    category: z.string().min(1),
    phase: z.number().int().min(0).max(6),
    reference: z.string().min(1),
    explanation: z.string().min(1),
    limit: z.string().min(1),
    example: z.string().min(1)
  })
});

const cases = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/cases" }),
  schema: z.object({
    row: z.number().int().positive(),
    title: z.string().min(1),
    level: z.string().min(1),
    reference: z.string().min(1),
    requirements: z.string().min(1),
    stages: z.string().min(1),
    tradeoff: z.string().min(1),
    question: z.string().min(1),
    answer: z.string().min(1)
  })
});

const workshops = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/workshops" }),
  schema: z.object({
    phase: z.number().int().min(0).max(5),
    slug: z.string().min(1),
    title: z.string().min(1),
    goal: z.string().min(1),
    sections: z.array(z.tuple([z.string(), z.string(), z.array(z.string())])).min(1),
    trace: z.tuple([z.string(), z.string(), z.string()]),
    quiz: z.array(z.tuple([z.string(), z.array(z.string()).min(2), z.number(), z.string(), z.string()])).min(1),
    code: z.tuple([z.string(), z.string(), z.string(), z.string(), z.string(), z.string()])
  })
});

export const collections = { skills, blocks, cases, workshops };
