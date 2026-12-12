# motorflow · contexto de producto

> Fuente para landing, anuncios y copy. Si algo cambia en el producto o en la
> oferta, se actualiza acá primero. Lo marcado `[FALTA]` lo completa el dueño.

## Qué es
El sitio web y el panel de gestión de una concesionaria, que además se puede
usar escribiéndole a ChatGPT o Claude.

## Para quién
Concesionarias chicas y medianas de Argentina (10 a 100 autos en stock, mayoría
usados), con 1 a 3 personas que venden y cargan stock. Hoy publican en
MercadoLibre e Instagram, llevan el stock en una planilla o en la cabeza y
atienden consultas por WhatsApp. No tienen web propia o tienen una que nadie
actualiza.

## Dolor (en palabras del dealer)
- "El auto lo cargo en ML, en Instagram y en la planilla. Cuando lo vendo, me
  queda publicado en algún lado y me siguen preguntando."
- "Cuánto le gané a cada auto no lo sé: la chapa, el service, la VTV están en
  papelitos."
- "Me buscan en Google y aparece la concesionaria de enfrente."
- "MercadoLibre me cobra cada vez más y no tengo otra vidriera."
- "No tengo tiempo de sentarme a la compu a cargar autos."
- `[FALTA: frases textuales de 3-5 dealers reales (chats, llamadas). Reemplazar estas.]`

## Resultado
- Sitio propio con dominio y marca, con el stock al día.
- Cargar un auto, anotar un gasto o saber el margen de una unidad con un mensaje
  en el chat que ya usa, desde el celular.
- Consultas de la web entran al panel; ventas con legajo digital.
- Medible: `[FALTA: tiempo real de carga de un auto por chat vs. por formulario]`.

## Diferencial
**Se maneja por chat desde ChatGPT o Claude** (servidor MCP). Ningún sistema
para concesionarias del mercado local lo ofrece `[FALTA: confirmar mirando a la
competencia directa]`. Detrás hay un panel completo (stock, leads, clientes,
ventas, cotizaciones en PDF, gastos y margen por auto, sync con MercadoLibre),
así que el chat no es un juguete: opera sobre el mismo sistema.

Secundarios: sin comisión por venta; sitio con dominio propio; ARS y USD
convertidos con la cotización del día.

## Pruebas disponibles
- Ninguna prueba social todavía (sin clientes ni testimonios publicables).
- Prueba honesta: producto real (capturas del panel en `public/mockups/`),
  prueba gratis de 15 días, sin permanencia, exportación de datos, soporte por
  WhatsApp con una persona.
- `[FALTA: grabación real de ChatGPT/Claude cargando un auto (15-20 s, vertical)]`
- `[FALTA: nombre y foto del fundador para el bloque "quién está detrás"]`

## Objeciones
1. "¿Tengo que pagar ChatGPT?" `[FALTA: qué plan de ChatGPT y de Claude permite conectores personalizados hoy]`
2. "¿Es difícil de conectar?" Hoy requiere pegar client ID/secret en la config
   avanzada. `[FALTA: ¿lo conectan ustedes por videollamada?]`
3. "¿Y si no uso IA?" El panel funciona solo; el chat es un atajo.
4. "¿La IA me va a inventar datos del auto?" Los autos entran como borrador y se
   publican solo cuando el dealer lo pide. Las descripciones usan solo lo que dijo.
5. "¿Tengo que dejar MercadoLibre?" No: se sincroniza (plan Media para arriba).
6. Precio / "¿me sirve con pocos autos?" Plan Base: 30 autos.
7. "¿Y si no me sirve?" Sin permanencia, exportás tus datos.

## Acción principal
Crear cuenta y arrancar la prueba gratis de 15 días (`/sign-up`, requiere
`NEXT_PUBLIC_ENABLE_LOGIN=true`). Secundaria: WhatsApp al equipo.

Prueba gratis real: 15 días, hasta 10 autos, 1 usuario, 20 pedidos por día al
chat, sin MercadoLibre. Sin tarjeta (no hay cobro automático).

## Tráfico
Meta Ads (Facebook / Instagram), mayormente celular y frío. El hero tiene que
coincidir con el anuncio: el anuncio muestra el chat cargando un auto.

## Precio
ARS por mes, IVA no incluido, ajuste aproximado por inflación cada 6 meses.
Sin comisión por venta.

| Plan | Precio | Autos | Usuarios | Chat IA | MercadoLibre | Botón WhatsApp | Pixel/Clarity |
|---|---|---|---|---|---|---|---|
| Base | $19.990 | 30 | 1 | 20/día | No | No | No |
| Media | $49.990 | 100 | 3 | Ilimitado | Sí | Sí | Sí |
| Premium | $99.990 | Ilimitados | Ilimitados | Ilimitado | Sí | Sí | Sí |
| Enterprise | A medida | | | | | | |

Medios de pago: `[FALTA: transferencia / Mercado Pago / factura A o B]`

## Voz
Vos, rioplatense, directo, de igual a igual con el dueño de la agencia. Sin
jerga de startup. Ejemplos con autos, patentes y precios argentinos.
