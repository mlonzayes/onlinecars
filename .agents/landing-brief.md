# Rediseño de la landing · brief y copy

Base: [product-marketing.md](product-marketing.md). Skill: `landing-que-vende`.

## Brief

- **Promesa ("Ahora podés…")**: ahora podés cargar un auto a tu web, anotarle
  un gasto o saber cuánto le ganaste mandándole un mensaje a ChatGPT.
- **Swap test**: un competidor local no puede poner esta frase. Pasa.
- **Transformación**: cargás el mismo auto en tres lados y no sabés el margen →
  un sistema con tu web, tu stock y tus números → que manejás desde el chat del
  celular, o desde el panel si preferís.
- **Audiencia**: dueño de concesionaria chica/mediana, llega desde un anuncio de
  Instagram, en el celular, sin haber oído hablar de motorflow.
- **Acción única**: "Probar 15 días gratis" → `/sign-up`. WhatsApp queda como
  salida secundaria (FAB + link en la FAQ), nunca como botón al lado del primario.
- **Reducción de riesgo junto al CTA**: sin tarjeta, cancelás cuando quieras,
  te ayudamos a conectarlo.

### Estructura

| # | Sección | Qué cambia respecto de hoy |
|---|---|---|
| 1 | Hero con el chat | Sale "Vendé más desde tu propio sitio" y los blobs azules. Entra el chat cargando un Corolla y la ficha que aparece en la web. |
| 2 | Problema | Sale la grilla de 3 fotos con ícono. Entra un texto corto en primera persona del dealer, con detalles del rubro. |
| 3 | "Pedíselo por chat" | Nueva. Tres pedidos reales con su respuesta: cargar, gasto, margen. Es la prueba del diferencial. |
| 4 | El sistema detrás | El showcase actual, recortado a 3 pantallas (sitio, stock + ML, consultas y ventas). |
| 5 | Cómo arrancás | Nueva. 3 pasos con plazos. Baja el miedo a "conectar una IA". |
| 6 | Quién está detrás + garantías | Reemplaza la grilla de 4 íconos. Mientras no haya clientes, la prueba es una persona con nombre. |
| 7 | Precios | Plan Media destacado; se corrige "WhatsApp bot" (no existe) y se suma el cupo de chat. |
| 8 | FAQ | Suma las objeciones de la IA. El form de contacto se va (la acción es el registro). |
| 9 | CTA final | Recap + mismo botón + riesgo. |

CTA repetido en: hero, después de la sección 3, después de precios (cada plan) y
al final. En mobile, barra fija abajo con el CTA a partir del scroll del hero.

### Dirección visual

- **Personalidad**: agencia de usados de barrio que trabaja bien. Directa,
  concreta, con olor a playón y no a oficina de startup.
- **Referencia real del rubro**: el precio escrito con fibrón amarillo en el
  parabrisas y la patente Mercosur. Nada de otras landings SaaS.
- **Elemento distintivo**: los números y precios en estilo "fibrón en el
  vidrio" y las etiquetas en placa de patente (`AE 482 KT`). El chat del hero es
  la foto principal, no un dashboard genérico.
- **Paleta**: fondo papel cálido `#F5F3EE`, tinta asfalto `#15171B`, acento
  amarillo fibrón `#FFD23F` solo en CTA y precios, azul patente `#1F3A93` para
  detalles. Se abandona el azul Tailwind por defecto.
- **Tipografía**: display con ancho variable y aire automotor (**Archivo**,
  usando el eje de ancho expandido para titulares) + DM Sans (ya self-hosted)
  para el texto. Se descarga el woff2 y se self-hostea igual que DM Sans.
- **Se van**: blobs difuminados, gradiente azul-índigo, chips con check
  circular, grilla de íconos redondeados, hero centrado con dos botones iguales.

## Copy

### 1. Hero

**Titular (recomendado A)**
- A. **Cargá un auto a tu web mandándole un mensaje a ChatGPT**
  Por qué: describe exactamente lo que muestra el anuncio y la imagen de al
  lado. Se entiende en 5 segundos sin saber qué es motorflow.
- B. **Tu concesionaria, manejada desde ChatGPT**
  Por qué: más corto y memorable para un anuncio, pero promete algo más vago.
- C. **"Cargame el Corolla 2019 a 18 millones" y ya está en tu web**
  Por qué: el más concreto; sirve si el anuncio abre con esa misma frase.

**Subtítulo**
motorflow es el sitio web y el sistema de tu agencia. Cargás el stock, anotás
gastos y ves cuánto ganaste en cada auto. Desde el panel o pidiéndoselo por
chat a ChatGPT o Claude, desde el celular.

**CTA (recomendado A)**
- A. **Probar 15 días gratis** · dice qué obtiene y el plazo.
- B. **Armar mi web gratis** · más tangible para quien no tiene sitio.
- C. **Cargar mi primer auto gratis** · empuja la primera acción de valor; probar en A/B.

Microcopy bajo el botón: *Sin tarjeta. Tu sitio queda online el mismo día.*
Link secundario: *Ver un ejemplo de chat ↓*

**Visual**: celular con la conversación real + al costado la ficha del auto
publicada en el sitio del dealer, con el precio en "fibrón".

Conversación del hero (calcada del comportamiento real del MCP):
> **Vos:** cargame un Corolla XEI 2019, 68.000 km, nafta, automático, blanco, a 18.500.000
> **ChatGPT:** Listo, cargué el Toyota Corolla XEI 2019 como borrador. ¿Lo publico en tu web?
> **Vos:** dale
> **ChatGPT:** Publicado. Ya está en tu catálogo. Las fotos las subís desde este link.

### 2. Problema

**Titular**: El mismo auto, cargado en tres lados

**Cuerpo**
El Corolla lo subiste a MercadoLibre, a Instagram y a la planilla. Lo vendiste
el sábado y el lunes te siguen preguntando si está.

La chapa y pintura que le hiciste está en un papelito, la VTV en un audio de
WhatsApp. Cuánto le ganaste, lo calculás a ojo.

Y cuando alguien busca tu agencia en Google, aparece la de enfrente.

(Sin CTA: es la sección de tensión.)

### 3. Pedíselo por chat

**Etiqueta**: Así se usa
**Titular**: Lo que le escribirías a tu empleado, se lo escribís al chat

Tres conversaciones cortas, cada una con su resultado en el sistema:

1. **Cargar un auto**
   > cargame la Hilux SRV 2021, 45 mil km, diésel, gris, US$ 32.000
   Resultado: la ficha queda como borrador. Se publica cuando vos decís.
2. **Anotar un gasto**
   > cargale 150.000 de detailing al Corolla
   Resultado: el gasto queda imputado a esa unidad y el margen se recalcula.
3. **Saber cuánto ganaste**
   > ¿cuánto le gané al Gol Trend que vendimos?
   Resultado: precio de venta, costo y gastos, en la moneda de la venta.

Cierre de sección: *Si no usás ChatGPT, todo esto se hace desde el panel.*
CTA: **Probar 15 días gratis**

Nota: "Lo que le escribirías a tu empleado" es la idea fuerza. Pasa el swap test
porque nombra el canal y el tipo de pedido.

### 4. El sistema detrás

**Titular**: Detrás del chat hay un sistema completo

| Pantalla | Título | Texto |
|---|---|---|
| `web_2.png` | Tu web, con tu marca | Catálogo con tu logo, tus colores y tu dominio. Se actualiza solo cuando cargás o vendés un auto. |
| `portales.png` | Seguís en MercadoLibre | Conectás tu cuenta y el stock queda sincronizado. Vendiste en la web, se pausa en ML. *(Plan Media)* `[FALTA: confirmar que la pausa es automática]` |
| `ventas.png` | Las consultas, al panel | Lo que te escriben desde la web entra con el auto que miraron. Lo seguís hasta la venta y guardás el legajo. |

### 5. Cómo arrancás

**Titular**: Tu web online hoy, el chat conectado esta semana

1. **Creás la cuenta** · 3 minutos. Nombre de la agencia, logo y WhatsApp.
2. **Cargás tus autos** · uno por uno, por chat o desde un Excel.
3. **Conectás ChatGPT o Claude** · `[FALTA: "lo hacemos juntos en una videollamada de 10 minutos" si es así]`

### 6. Quién está detrás

**Titular**: Lo hacemos desde Buenos Aires y nos escribís por WhatsApp

Cuerpo: `[FALTA: 2-3 frases del fundador en primera persona: quién es, por qué
lo armó, que contesta él. Con foto real.]`

Garantías (en línea, sin íconos en círculo):
Cancelás cuando quieras. Te llevás tu stock y tus clientes en Excel. Hablás con
una persona.

### 7. Precios

**Titular**: Pagás por mes. Lo que vendés es tuyo

Subtítulo: Sin comisión por venta. Precios en pesos, IVA no incluido.

Cambios:
- Media: "WhatsApp bot" → **Botón de WhatsApp en tu web** (lo que existe).
- Suma fila de chat: Base "20 pedidos por día" · Media/Premium "Sin límite".
- Se quita "Potenciado por motorflow" de la lista de features (en Base es un
  límite, no un beneficio). Se aclara en Base: *Muestra "Hecho con motorflow" en tu web*.
- Etiqueta de Media: **La que más conviene si publicás en MercadoLibre**
  (en vez de "Más elegida", que sin clientes es un dato inventado).
- Botones: **Probar Base gratis**, **Probar Media gratis**, **Probar Premium gratis**, Enterprise **Hablar con nosotros**.

### 8. FAQ (orden por poder de desbloqueo)

1. **¿Necesito pagar ChatGPT o Claude?** `[FALTA: respuesta verificada por plan]`
2. **¿Y si no quiero usar inteligencia artificial?** Usás el panel. El chat es un atajo para hacer lo mismo desde el celular.
3. **¿La IA puede inventar datos de un auto?** Los autos entran como borrador y se publican cuando vos lo pedís. La descripción se arma solo con lo que le dijiste.
4. **¿Cobran comisión por venta?** No. Pagás el plan y lo que vendés es tuyo.
5. **¿Tengo que dejar MercadoLibre?** No. Desde el plan Media conectás tu cuenta y el stock queda sincronizado.
6. **¿Qué incluye la prueba gratis?** 15 días, hasta 10 autos y el chat con 20 pedidos por día. Sin tarjeta.
7. **¿Qué pasa si no me sirve?** Cancelás cuando quieras y te llevás tus datos.

Debajo: *¿Otra duda? Escribinos por WhatsApp* (link a `SITE_WHATSAPP_URL`).

### 9. CTA final

**Titular**: Cargá tu primer auto hoy
**Texto**: 15 días para probarlo con tu stock. Si no te sirve, no pagás nada.
**Botón**: Probar 15 días gratis
**Microcopy**: Sin tarjeta.

### Meta

- **title** (≤60): Sistema para concesionarias que manejás desde ChatGPT · motorflow
- **description** (≤155): Web propia, stock, consultas y margen por auto. Cargá un auto o un gasto mandándole un mensaje a ChatGPT o Claude. Probalo 15 días gratis.

## Lista de [FALTA]

1. Grabación real de ChatGPT/Claude usando el MCP (vertical, 15-20 s). Hero y anuncio.
2. Qué plan de ChatGPT y de Claude permite conectores personalizados hoy.
3. Si ustedes conectan el chat por videollamada (cambia el paso 3 y una FAQ).
4. Que el MCP esté habilitado en producción (`MCP_OAUTH_CLIENT_IDS`) y el self-serve abierto (`NEXT_PUBLIC_ENABLE_LOGIN=true`).
5. Nombre, foto y 2-3 frases del fundador.
6. Si vender en la web pausa la publicación en ML automáticamente.
7. Medios de pago.
8. Frases textuales de dealers para la sección Problema.

## A/B tests (priorizados)

1. **Hero**: chat (A) vs. "sitio propio sin comisiones" (el actual). Hipótesis: en
   tráfico frío de Meta, el chat genera más clics al CTA por novedad, pero puede
   registrar menos cuentas que completan el onboarding. Medir hasta
   `CompleteRegistration`, no solo clic.
2. **CTA**: "Probar 15 días gratis" vs. "Cargar mi primer auto gratis".
3. **Precio**: mostrar los 4 planes vs. solo Media con link "ver otros planes".
   Hipótesis: menos opciones, menos parálisis en mobile.

## Decisiones tomadas (13/10/2026)

- **Hero final**: "Manejá tu concesionaria con IA" (pedido de Mateo: no atarlo a
  ChatGPT). Lo concreto lo ponen el subtítulo («cargame el Corolla 2019 a 18
  millones») y el chat de la derecha.
- **Onboarding**: el equipo le conecta la IA a cada concesionaria. Se dice en
  hero, en "Cómo arrancás" y en la FAQ.
- **Self-serve abierto**: acción principal = `/sign-up`.
- **Quién está detrás**: Mateo Lonzayes. Falta foto y validar la cita.
- **Video**: Mateo graba la carga de un auto desde Claude; va en
  `HERO_VIDEO_SRC` (`hero-chat-demo.tsx`).
- **Corrección**: el dominio propio NO está disponible (el panel dice
  "Próximamente"). Se sacó de la landing; no prometerlo hasta que salga.

## Ajustes de la segunda vuelta (13/10/2026)

- **Paleta**: negro, gris y el azul del logo (`brand`). Se descartó el
  amarillo fibrón. Titulares en Archivo light; sombras suaves en lugar de las
  duras; bordes de 1px.
- **Sello de motorflow**: lo muestran Base, Media y Premium; solo Enterprise va
  sin él (dato del negocio). OJO: `PLAN_LIMITS` en `src/lib/plans.ts` todavía
  tiene `showPoweredBy: false` para Media y Premium.
- **Integraciones**: sección nueva solo con lo que existe (ChatGPT, Claude,
  Mercado Libre, WhatsApp, Meta, Clarity, Excel, dólar BCRA). En lugar de "y
  muchas más" va "Contanos cuál usás y la evaluamos".
- **Navbar y footer**: barra fina a todo el ancho, footer claro con fuente light.
- **Responsive**: titular del hero con clamp() para notebooks y zoom; menú
  mobile hasta `lg` (en tablet no entraban los links).

## Tercera vuelta (13/10/2026)

- **Copy corto**: titulares de una línea, subtítulos de una frase, FAQ con
  respuestas de una línea. Los 15 días se dicen en el hero y en el cierre;
  el resto de los botones dice "Probar gratis" (`getPrimaryCta().shortLabel`).
  Sin "Sin tarjeta".
- **Componentes shadcn**: `Button` (como Link, con `nativeButton={false}`),
  `Badge`, `Input`, `Textarea`, `Label`. Se eliminó la etiqueta tipo patente.
- **Bandas oscuras en azul** (`navy` #0b1d3f), no en negro.
- **Modo claro forzado en marketing**: wrapper `.light` + `@custom-variant dark`
  que se corta dentro de `.light`. Sin esto, con el sistema en dark, los
  componentes de shadcn salían con estilos oscuros.
- **Contacto**: solo "Contactanos" y el form con placeholders.

## Cuarta vuelta (13/10/2026)

- Fuente de titulares: **Outfit** (redonda), reemplaza a Archivo.
- Hero sin badge. Ocupa 100svh en desktop; el titular escala con
  min(vw, svh) y la ficha del auto va dentro del chat. Verificado en
  1920×1000, 1280×650, 1024×600 y 390×700: CTA y chat entran sin scroll.
