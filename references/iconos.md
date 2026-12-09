# Iconos y logos: solo oficiales

Nunca dibujes, inventes ni pidas a una IA que recree el logo de una marca. Usa siempre el archivo oficial.

1. **Simple Icons** (CC0, más de 3000 marcas con su color oficial):
   ```
   python3 scripts/icono.py --buscar youtube
   python3 scripts/icono.py <proyecto> claude youtube github [--color original|blanco|negro|#hex]
   ```
   Deja `icons/<marca>.svg` en el proyecto. Úsalo como `"img":"icons/claude.svg"` en `ctas`, `roadmap`, `insets` (`kind: image`), `image` o el prop `logo` de `story`.
2. Si la marca no está, descarga su **press kit oficial** (p. ej. Anthropic: https://www.anthropic.com/press-kit). Guarda el archivo en el proyecto, no en el repo de la skill.
3. Respeta las reglas de marca: sin deformar, sin cambiar colores (salvo versión monocroma oficial), con aire alrededor y sin sugerir que la marca patrocina el video.
