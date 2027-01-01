import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'

const posts = defineCollection({
  // Load Markdown and MDX files in the `src/blog-writing/posts/` directory.
  loader: glob({ base: './src/blog-writing/posts', pattern: '**/*.{md,mdx}' }),
  // Type-check frontmatter using a schema
  schema: () =>
    z.object({
      title: z.string(),
      // Transform string to Date object
      pubDate: z.coerce.date(),
      image: z.string().optional(),
      tags: z.array(z.string()).optional(),
      category: z.string().optional(),
      // 서평: 책 정보. 적으면 제목 옆에 표지가 서고 쓴 날 대신 이 정보가 보인다
      book: z
        .object({
          author: z.string(),
          translator: z.string().optional(),
          publisher: z.string(),
          published: z.coerce.date()
        })
        .optional()
    })
})

const about = defineCollection({
  // Load Markdown files in the `src/blog-writing/about/` directory.
  loader: glob({ base: './src/blog-writing/about', pattern: '**/*.md' }),
  // Type-check frontmatter using a schema
  schema: z.object({})
})

export const collections = { posts, about }
