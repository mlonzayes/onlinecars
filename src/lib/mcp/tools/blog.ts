import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { POST_CATEGORIES } from "@/data/post-types";
import { isSuperAdmin } from "@/lib/super-admin";
import { createBlogDraft, listBlogPosts } from "@/lib/services/blog/drafts";
import { runTool } from "../run-tool";
import type { McpContext } from "../context";
import { day } from "./format";

/**
 * Blog de la WEB PRINCIPAL (motorflowapp.com). Lo usa la tarea programada de
 * Claude que escribe una nota por día.
 *
 * Se registra SOLO para super-admins y SOLO en el canal "mcp":
 * - Un dealer conectado a Claude no tiene que ver ni poder usar estas tools.
 * - El chat del panel reusa este server en memoria; sin el filtro de canal,
 *   la tool aparecería en el chat de los concesionarios.
 * El servicio vuelve a chequear super-admin por las dudas.
 */

const createDraftSchema = z.object({
  titulo: z.string().describe("Hasta 65 caracteres, con la frase que buscaría el lector en Google."),
  slug: z.string().optional().describe("URL de la nota. Si no va, sale del título."),
  bajada: z.string().describe("1 o 2 frases, 30 a 160 caracteres."),
  categoria: z.enum(POST_CATEGORIES),
  cuerpo: z
    .string()
    .describe(
      'Markdown simple: subtítulos "## ", párrafos, listas "- " o "1. ", **negrita** y links internos [texto](/ruta). ' +
        "Sin \"# \", imágenes, tablas ni HTML. Mínimo 200 caracteres."
    ),
  resumen: z.array(z.string()).max(5).describe("3 puntos que respondan la pregunta de la nota (TL;DR)."),
  preguntas: z
    .array(z.object({ pregunta: z.string(), respuesta: z.string() }))
    .max(10)
    .describe("3 o 4 preguntas frecuentes reales del lector."),
  fuentes: z
    .array(z.object({ nombre: z.string(), url: z.string() }))
    .max(10)
    .describe("Solo artículos que leíste de verdad, con URL https://."),
});

export function registerBlogTools(server: McpServer, ctx: McpContext): void {
  if (ctx.source !== "mcp" || !isSuperAdmin(ctx.dealership.currentUser.clerkUserId)) return;

  server.registerTool(
    "listar_notas_blog",
    {
      title: "Notas del blog de motorflow",
      description:
        "Notas del blog de motorflowapp.com (borradores y publicadas), las más nuevas primero. " +
        "Usala antes de escribir para no repetir un tema y para linkear notas publicadas con /blog/<slug>.",
      inputSchema: z.object({ cantidad: z.number().int().min(1).max(100).default(40) }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ cantidad }) =>
      runTool(ctx, "listar_notas_blog", async () => {
        const posts = await listBlogPosts(ctx, cantidad);
        return posts.map((p) => ({
          titulo: p.title,
          ruta: `/blog/${p.slug}`,
          categoria: p.category,
          estado: p.status,
          publicada: day(p.publishedAt),
          creada: day(p.createdAt),
        }));
      })
  );

  server.registerTool(
    "crear_borrador_blog",
    {
      title: "Crear borrador en el blog de motorflow",
      description:
        "Guarda una nota como BORRADOR en el blog de motorflowapp.com. No la publica: se revisa y se publica " +
        "a mano desde /admin/blog. Donde falte un dato real, dejá [DATO: qué falta]: bloquea la publicación " +
        "hasta que alguien lo complete.",
      inputSchema: createDraftSchema,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    (input) =>
      runTool(ctx, "crear_borrador_blog", async () => {
        const post = await createBlogDraft(ctx, {
          title: input.titulo,
          slug: input.slug,
          excerpt: input.bajada,
          category: input.categoria,
          body: input.cuerpo,
          tldr: input.resumen,
          faqs: input.preguntas.map((f) => ({ question: f.pregunta, answer: f.respuesta })),
          sources: input.fuentes.map((s) => ({ label: s.nombre, url: s.url })),
        });
        return {
          mensaje: "Borrador guardado. Se publica a mano desde el admin.",
          titulo: post.title,
          ruta: `/blog/${post.slug}`,
          revisar: `${ctx.appOrigin}/admin/blog/${post.id}`,
        };
      })
  );
}
