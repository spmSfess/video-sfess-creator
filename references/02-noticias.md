# Formato 2 · NOTICIA DEL DÍA (tech news)

**Promesa:** "Esto pasó hoy, esto significa para ti, esto tienes que hacer."
**Por qué funciona:** urgencia + relevancia. Gana por **velocidad** (publicar en 24–48 h) y por **traducir** la noticia a consecuencias concretas. Ejemplos: Google parchó una vulnerabilidad, salió una herramienta nueva, una empresa cambió precios o términos, un modelo nuevo.

## Regla de oro: la verificación
- Antes de escribir, **busca en web la fuente primaria** (blog oficial, aviso de seguridad, CVE, changelog, nota de prensa) y al menos 1 medio confiable. Guarda las URLs.
- Fechas, versiones, CVE, puntajes CVSS, cifras y nombres: **cópialos de la fuente**, no de memoria. Si algo no está confirmado, dilo ("según reportes", "aún no confirmado") o quítalo.
- La escena `browser` con la **captura de la fuente oficial** es la prueba visual: resalta la línea exacta del anuncio. Pon la fuente en pantalla (`stat.source`, `news.source`).
- Nada de pánico falso: si el riesgo es bajo para la mayoría, dilo.

## Enfoque que vende
- **Lo que significa para ti > lo que pasó.** "Si usas Chrome, actualiza hoy" vale más que "Google publicó el boletín…".
- **Una noticia por video** (o un "3 noticias de la semana" con estructura fija).
- **Acción concreta al final:** qué actualizar, qué revisar, qué probar. Si hay pasos, muéstralos en `browser` (dónde hacer clic) o `terminal`.

## Estructura (vertical 35–60 s · horizontal 1:30–3 min)
| Tramo | Vertical | Qué pasa | Escena |
|---|---|---|---|
| Gancho | 0–3 s | El titular traducido a impacto + quién está afectado | `hook` con `kicker` "URGENTE"/"NUEVO" o `news` con sello |
| Qué pasó | 3–15 s | Hecho verificado, fuente en pantalla | `news` (fuente, fecha, titular, sello) → `browser` sobre el anuncio oficial con resaltado |
| Por qué importa | 15–30 s | La consecuencia, con 1 cifra | `stat` (con `source`) o `compare` antes/después |
| Qué hacer | 30–45 s | Pasos concretos | `browser` con cursor y clics, `terminal`, `bullets` |
| Remate | 45–55 s | Opinión breve + pregunta | `section` + cierre |

## Ganchos (fórmulas + ejemplos)
1. **Afectado + acción:** "Si usas Chrome, actualízalo hoy. Te explico por qué."
2. **Antes/después:** "Desde hoy, GitHub Copilot ya no funciona igual."
3. **Cifra con fuente:** "Una vulnerabilidad con calificación 9.8 de 10. Y ya la están explotando." (solo si la fuente lo dice)
4. **Revelación:** "Google acaba de lanzar una herramienta gratis que reemplaza a… "
5. **Pregunta directa:** "¿Tu contraseña está en la filtración de hoy? Revísalo en 10 segundos."

Sellos de `news.stamp` según el caso: `VULNERABILIDAD` (coral), `PARCHEADO` (verde), `NUEVO` (azul), `CONFIRMADO`/`RUMOR` (ámbar).

## Técnicas de retención
- Abre con la consecuencia, no con el contexto.
- Muestra la **fuente real** en el navegador en los primeros 10 s (credibilidad = retención).
- Si hay pasos, el espectador se queda para verlos: anúncialos en el gancho ("y te digo cómo protegerte").

## Título y miniatura
- "Actualiza Chrome HOY (falla crítica)", "Google lanzó X: lo probé", "Lo que cambia con Y desde hoy".
- Miniatura: logo/producto (sin usar marcas como si fueran tuyas) + sello coral o verde.

## Ejemplo de guion (vertical, ~45 s) — plantilla, rellena con datos verificados
```
[serious] Si usas {NOMBRE DEL PRODUCTO}, actualízalo hoy. Te explico por qué.

[curious] {EMPRESA} publicó el {FECHA} un parche para una falla que permitía {QUÉ PERMITÍA, EN PALABRAS SIMPLES}.

[serious] Está calificada como {SEVERIDAD} y, según {FUENTE}, {YA SE ESTÁ EXPLOTANDO / AÚN NO HAY ATAQUES CONOCIDOS}.

[warm] Para protegerte: abre {DÓNDE}, entra a {MENÚ}… y verifica que tengas la versión {VERSIÓN} o más nueva.

[curious] ¿Ya actualizaste? Cuéntame en comentarios.
```
Escenas: `news` (sello VULNERABILIDAD) → `browser` del aviso oficial con resaltado de la línea clave → `stat` (severidad, con fuente) → `browser` con `cursor` y `click` mostrando dónde actualizar → `section` + cierre.

## Búsqueda de temas del día
Si la persona no trae tema: busca noticias de las últimas 48 h (blogs oficiales de seguridad, changelogs de herramientas populares, lanzamientos de modelos, avisos de CISA/CVE) y propón 5 con: titular, por qué le importa al público, fuente, y un gancho para cada una.
