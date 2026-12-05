import "server-only";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { isSuperAdmin } from "@/lib/super-admin";
import { slugify } from "@/lib/blog-slug";
import { toArLocalInput, toBlogPostData, toFormValues } from "@/lib/blog-admin";
import { invalidateBlogPosts } from "@/lib/blog-posts";
import { blogPostSchema } from "@/lib/validators/blog-post";
import type { PostCategory, PostFaq, PostSource } from "@/data/post-types";
import { ServiceError } from "../service-error";
import { logMeta, type ServiceContext } from "../context";

/**
 * Notas del blog de la WEB PRINCIPAL desde el MCP (la tarea programada de
 * Claude que escribe una nota por día). El blog es de la plataforma, no de un
 * concesionario: el único guard es super-admin, y el dealership del contexto
 * no se usa para nada más.
 *
 * `createBlogDraft` solo crea BORRADORES. `publishBlogPost` publica, pero lo
 * llama la IA solo cuando el super-admin lo pide después de leer la nota: una
 * nota de IA publicada sin leer es lo que Google castiga como contenido
 * masivo, y arrastra a todo el dominio.
 */

export interface BlogDraftInput {
  title: string;
  slug?: string;
  excerpt: string;
  category: PostCategory;
  body: string;
  tldr: string[];
  faqs: PostFaq[];
  sources: PostSource[];
}

// Si todavía no hay notas, firma la plataforma.
const FALLBACK_AUTHOR = {
  authorName: "Equipo motorflow",
  authorInitials: "MF",
  authorType: "Organization",
  authorUrl: null,
} as const;

function assertSuperAdmin(ctx: ServiceContext, event: string): void {
  if (isSuperAdmin(ctx.dealership.currentUser.clerkUserId)) return;
  logger.warn(ctx.requestId, `${event}.forbidden`, logMeta(ctx));
  throw new ServiceError("forbidden", "Solo el equipo de motorflow puede escribir en el blog.");
}

async function uniqueSlug(base: string): Promise<string> {
  const slug = slugify(base) || `nota-${Date.now()}`;
  const taken = await prisma.blogPost.findUnique({ where: { slug }, select: { id: true } });
  return taken ? `${slug.slice(0, 88)}-${new Date().toISOString().slice(0, 10)}` : slug;
}

export async function createBlogDraft(ctx: ServiceContext, input: BlogDraftInput) {
  assertSuperAdmin(ctx, "blog.draft.create");

  const author =
    (await prisma.blogPost.findFirst({
      orderBy: { createdAt: "desc" },
      select: { authorName: true, authorInitials: true, authorType: true, authorUrl: true },
    })) ?? FALLBACK_AUTHOR;

  // Mismo schema que el editor de /admin/blog: si pasa acá, se abre y se guarda allá sin sorpresas.
  const parsed = blogPostSchema.safeParse({
    ...input,
    slug: await uniqueSlug(input.slug || input.title),
    coverImage: null,
    ...author,
    status: "draft",
    publishAt: null,
    contentUpdatedOn: null,
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new ServiceError("invalid_input", `La nota no se guardó. Corregí esto y reintentá: ${problems}`);
  }

  const created = await prisma.blogPost.create({
    data: toBlogPostData(parsed.data),
    select: { id: true, slug: true, title: true },
  });
  invalidateBlogPosts();
  logger.info(ctx.requestId, "blog.draft.created", logMeta(ctx, { postId: created.id }));
  return created;
}

/**
 * Publica una nota existente (por id o slug). Pasa por el mismo `blogPostSchema`
 * que el editor, así que una nota con `[DATO: …]` pendiente NO se publica.
 * `publishAt` en hora argentina ("YYYY-MM-DDTHH:mm"); sin fecha, sale ahora.
 * Con fecha futura queda programada (ver BlogPost.publishedAt).
 */
export async function publishBlogPost(ctx: ServiceContext, idOrSlug: string, publishAt?: string) {
  assertSuperAdmin(ctx, "blog.publish");

  const key = idOrSlug.trim().replace(/^\/?blog\//, "");
  const row = await prisma.blogPost.findFirst({ where: { OR: [{ id: key }, { slug: key }] } });
  if (!row) throw new ServiceError("not_found", "No encontré esa nota. Usá el id o la ruta de listar_notas_blog.");

  const parsed = blogPostSchema.safeParse({
    ...toFormValues(row),
    status: "published",
    publishAt: publishAt ?? toArLocalInput(new Date()),
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => i.message).join("; ");
    throw new ServiceError("invalid_input", `La nota no se publicó: ${problems}`);
  }

  const updated = await prisma.blogPost.update({
    where: { id: row.id },
    data: toBlogPostData(parsed.data),
    select: { id: true, slug: true, title: true, publishedAt: true },
  });
  invalidateBlogPosts();
  logger.info(ctx.requestId, "blog.published", logMeta(ctx, { postId: updated.id }));
  return updated;
}

/** Notas existentes, para no repetir temas y linkear entre notas. */
export async function listBlogPosts(ctx: ServiceContext, limit: number) {
  assertSuperAdmin(ctx, "blog.list");
  return prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, slug: true, title: true, category: true, status: true, publishedAt: true, createdAt: true },
  });
}
