# Formato 3 · REPOSITORIOS, APPS Y HERRAMIENTAS

**Promesa:** "Esta herramienta te ahorra X. Te la enseño funcionando."
**Por qué funciona:** valor inmediato y guardable ("lo voy a usar"). Es el formato más visual: **se ve la herramienta real** en el navegador y en la terminal.

## Enfoque que vende
- **El resultado primero, la herramienta después.** Muestra lo que logra (una búsqueda instantánea, una UI bonita, un proceso automatizado) antes de decir cómo se llama.
- **Prueba social real:** estrellas, descargas, quién lo usa, benchmark del README. Solo datos que se ven en la página o en la API (`gh api repos/OWNER/REPO`, crates.io, npm, PyPI).
- **De 0 a funcionando en pantalla:** instalación (1 línea) + primer uso. Si el comando es real, que sea correcto; si la salida es ilustrativa, rotula la escena como "(ejemplo)".
- **Comparación con lo que ya usan:** `compare` "grep vs ripgrep", "Postman vs Bruno".
- **Licencia y costo** cuando importan (open source, gratis, de pago).

## Recorrido de cámara en el navegador (lo que hace que se vea pro)
1. Plano general de la página (1 s) → la persona entiende dónde está.
2. **Escritura** en el buscador o la URL (`typing`): la cámara se acerca y **sigue las letras**.
3. Zoom a la descripción (`cam` → `focus`) + resaltado "Qué hace".
4. Scroll a la prueba (benchmark, estrellas, captura del README) + resaltado con etiqueta de la cifra.
5. Cursor que hace clic en "Install"/"Code" (`cursor` con `click:true`).
6. Corte (transición) a la terminal: instalación y primer uso con la cámara siguiendo el comando.

## Estructura (vertical 40–60 s · horizontal 2–4 min)
| Tramo | Vertical | Qué pasa | Escena |
|---|---|---|---|
| Gancho | 0–3 s | El dolor o el resultado sorprendente | `hook` (bg 3d) + `punch` |
| Qué es | 3–12 s | Página real, escritura, zoom a la descripción | `browser` (`typing`, `cam`, `highlight`) |
| Prueba | 12–22 s | Benchmark, estrellas, quién lo usa | `browser` (scroll + resaltado) o `repo` / `stat` |
| Demo | 22–40 s | Instalar y usar | `terminal` / `code` |
| Trucos | 40–50 s | 2–3 tips | `bullets` |
| Remate | 50–58 s | "Guárdalo" + pregunta | `section` + cierre |

## Ganchos (fórmulas + ejemplos)
1. **Dolor:** "¿Sigues buscando en tu código con grep? Hay algo mucho más rápido."
2. **Resultado imposible:** "Esta app convierte cualquier página web en una API. Gratis."
3. **Lista curada:** "5 repos de GitHub que deberías conocer si programas en Python."
4. **Reemplazo:** "Deja de pagar por X. Este proyecto open source hace lo mismo."
5. **Número real:** "Cuarenta mil estrellas en GitHub… y casi nadie lo conoce." (cifra del momento de la captura)

## Técnicas de retención
- No digas el nombre en el primer segundo: el resultado engancha, el nombre se recuerda después.
- Cámara siempre en movimiento sobre la captura: zoom, scroll, resaltado, cursor. Una captura quieta pierde gente.
- Un "truco" final que solo saben los que lo usan (bucle abierto desde el gancho: "y el tercer truco es el mejor").

## Título y miniatura
- "ripgrep: busca en tu código en milisegundos", "El repo que reemplaza a X", "5 herramientas CLI que uso diario".
- Miniatura: captura de la herramienta + cifra grande (estrellas o benchmark).

## Datos del repo (para la escena `repo`)
- GitHub: `gh api repos/OWNER/REPO --jq '{d:.description,s:.stargazers_count,f:.forks_count,l:.language,lic:.license.spdx_id,t:.topics}'`. Si la API no está disponible, toma los datos de la captura (`capture.js --dump`) y di la fecha de captura.
- Redondea estrellas ("40 mil") en la voz; en pantalla usa la cifra exacta que cuenta hacia arriba.

## Ejemplo completo
El demo `ripgrep` incluido (ver `templates/demo-ripgrep/`) usa exactamente este formato: gancho de dolor → crates.io con escritura en el buscador → zoom a la descripción → benchmark del README con resaltados (0.082 s vs 3.34× más lento) → terminal con `cargo install` → 3 trucos → remate.

## Versión completa: "qué es + cómo funciona"
Para repos y apps, el recorrido recomendado es mostrarlo en el navegador → explicar cómo funciona por dentro en isométrico (`iso`) → enseñar el código real con notas (`code` + `codeFile`) → usarlo en la terminal. Detalle en `recorridos.md`; ejemplo probado en `templates/demo-recorrido/`.
