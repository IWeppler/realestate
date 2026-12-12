# Escala — dirección creativa

Página `/escala/`. La implementación de Astro está en [`src/pages/escala.astro`](../src/pages/escala.astro). Los enlaces con `#` llevan a una etapa dentro del mismo recorrido.

## Dirección vigente

Escala está pensada para 144 puestos. El recorrido actual avanza del 0,69 % al 8,33 %. Abajo a la izquierda quedan el porcentaje y el nombre de la frecuencia, cuando el puesto tiene uno asignado. Al pasar del puesto 12 aparece un candado con «Próximamente» sobre el último plano oscurecido. En cada salto, la cámara retrocede desde un punto compartido y revela dónde encaja lo que ya vimos. En el sistema solar el encuadre pasa de la Tierra al Sol para preparar la salida hacia la galaxia.

| Salto | Qué se revela al alejarse | Planos breves | Ancla que se sigue |
| --- | --- | --- | --- |
| ĖTER → LAÅR | El átomo pertenece a una red de materia que vemos en la mano de una persona. | Red molecular y dorso de la mano. | El punto ámbar del átomo, recuperado en la red y en la piel. |
| LAÅR → VATIØN | La Tierra aloja a las personas que en conjunto dan origen a VATIØN, la frecuencia colectiva. | Personas en el mismo paisaje y luces de ciudades desde órbita. | La figura inicial y luego una concentración de luces en la Tierra nocturna. |
| VATIØN → KÕVAK | La Tierra es uno de los planetas que orbitan el Sol. | Tierra en el entorno solar. | La Tierra queda cerca del centro del plano ampliado del sistema solar. |
| KÕVAK → HYÖXZ | El Sol forma parte del vecindario estelar de la Vía Láctea. | Vista general del sistema solar del primer deploy y detalle del brazo galáctico. | El encuadre se abre de la Tierra al Sol, que pasa a leerse como una estrella entre otras. |
| HYÖXZ → IØVANNY | La Vía Láctea comparte el Grupo Local con Andrómeda, Triángulo y galaxias más pequeñas. | Imagen principal del Grupo Local. | El núcleo de la Vía Láctea queda cerca del centro mientras aparecen las galaxias vecinas. |
| IØVANNY → VĒLLEZIEL | El Grupo Local aparece en la periferia del supercúmulo de Virgo. | Imagen principal de Virgo. | El Grupo Local queda en el centro del encuadre y el cúmulo de Virgo aparece hacia la derecha. |
| VĒLLEZIEL → LÏZIR | El supercúmulo de Virgo se ve dentro de la estructura más extensa de Laniakea. | Flujos dorados de Laniakea. | El encuadre abre desde la convergencia luminosa de la parte superior izquierda. |

Después de LÏZIR, Iekevelleziel muestra la ilustración de la Gran Muralla de Hércules–Corona Boreal (6,25 %). El salto abre desde el nodo ámbar central de la red violeta. Le siguen Qulzar (6,94 %) y Yokkavell (7,64 %).

Los tramos que siguen a HYÖXZ usan el mismo control por scroll con las imágenes principales. La pertenencia del sistema solar a la Vía Láctea está descrita en [Solar System Facts de NASA](https://science.nasa.gov/solar-system/solar-system-facts/). Los planos son ilustraciones y el tamaño en metros es orientativo.

## Crear y preparar imágenes

1. Elegir las imágenes de salida y llegada como referencias de ImageGen. Incluir las dos en el prompt y describir qué conserva cada una, por ejemplo la silueta, el borde atmosférico, la dirección de la luz o el color de un brazo galáctico.
2. Describir qué información revela la distancia nueva. Pedir un encuadre panorámico 16:9, una escena de borde a borde y el ancla cerca del centro. Mantener el negro, el azul petróleo y el ámbar de las referencias. Evitar que el encuadre o un elemento gráfico dibujen un borde alrededor del foco.
3. Revisar la imagen generada junto a las dos referencias. Buscar el punto reconocible en píxeles y medir también cuánto ocupa el motivo en cada plano. Así se puede empatar el tamaño durante el cambio de imagen y evitar que el motivo crezca al alejarse.
4. Conservar los originales. Convertir la salida a WebP en `public/escala/fx/` con `sharp`, calidad 89 y `effort: 6` para los planos generados. `node scripts/prepare-escala.mjs` regenera los WebP a partir de los PNG **numerados** de `public/escala/`, con calidad 90. El script aclara el lado nocturno de `03-vation.png` y deja los WebP intermedios existentes en su lugar.

Prompts exactos de [ĖTER → LAÅR](escala-eter-laar-prompts.txt), [LAÅR → VATIØN](escala-laar-vation-prompts.txt) y [los planos del entorno solar y el brazo galáctico](escala-vation-kovak-prompts.txt).

## Montaje, cámara y foco

- `scenes` contiene las imágenes ya disponibles, con `step` para el puesto y `id` para el ancla. Los puestos 11 y 12 conservan temporalmente la última imagen disponible. `namesWithoutImages` permite mostrar el nombre de una frecuencia mientras espera su imagen. Para subir una nueva, agregá su entrada en orden de `step` y mantené `totalSteps` en 144. `lastOpenStep` indica hasta dónde avanza el porcentaje. `bridges` usa el índice del puesto de salida, empezando en cero. Las claves `2` y `3` contienen los planos intermedios de VATIØN → KÕVAK y KÕVAK → HYÖXZ.
- `focal` es `[x / ancho, y / alto]` medido en la imagen completa desde la esquina superior izquierda. `[0.5, 0.5]` apunta al centro. Para calcular el foco, medir el detalle real en la imagen elegida y usar esa coordenada en lugar de la posición solicitada en el prompt.
- `lockAxis: true` mantiene ese punto en el centro durante el cambio de tamaño, tanto al entrar como al salir del plano. Debe estar activo en ambas imágenes principales y en los intermedios del salto que lo requiera. Por ejemplo, VATIØN ancla las luces de Norteamérica en `[0.451, 0.409]`. Para ĖTER → LAÅR, `exitHorizon` conserva el ajuste particular del plano de la mano.
- `zoom` es la ampliación de entrada que se va reduciendo al abrir el encuadre. Ajustarla comparando el motivo en el final de un plano y el inicio del siguiente.
- `fitWidth: true` ajusta el encuadre en reposo al ancho de la pantalla. En KÕVAK permite que el Sol del borde derecho quede visible también en móvil.
- Cada salto con puentes tiene un único recorrido de scroll de `190svh`, marcado con `data-transition="extended"`. La curva de aceleración se aplica una vez al salto completo. Los planos intermedios pasan brevemente por la misma capa fija, sin pausa, títulos ni anclas propias. Las demás transiciones conservan su recorrido de `160svh`.
- La página actualiza el zoom al desplazarse y reproduce el mismo recorrido en sentido contrario al subir. Si un puente aún no está cargado, usa las imágenes principales. Con movimiento reducido o sin JavaScript, las imágenes y el candado quedan en el flujo normal.

## Revisar un salto nuevo

Abrir `/escala/` y recorrer el salto despacio, en ambos sentidos, en escritorio y móvil. Comprobar que las imágenes carguen en WebP, que los intermedios aparezcan en el orden acordado y que al detener el scroll se reconozca el mismo punto en el centro. Revisar especialmente los cruces a media opacidad para detectar un motivo duplicado, un salto de tamaño o un borde rectangular. Probar también el enlace directo a la etapa y la navegación en modo de movimiento reducido. Ejecutar `npm run build` al terminar.

## Portada para compartir

`public/escala/og.jpg` es un JPEG de 1200 × 630 px. Se generó con ImageGen a partir del átomo de `01-atom.png` y la galaxia de `04-universe.png`. La portada conserva el mismo eje visual del recorrido y lleva el título «Escala» y la bajada «Del átomo al omniverso».

La página publica las etiquetas Open Graph y una tarjeta grande para X. En producción, la URL absoluta usa `Astro.site`, `SITE_URL` o el dominio de producción proporcionado por Vercel, en ese orden. En una compilación con otro proveedor, configurar `SITE_URL` con la URL pública completa antes de correr `npm run build`.

Prompt original de ImageGen

```text
Create an outstanding Open Graph cover for the cinematic web project ESCALA, a journey from an atom to the cosmos. One single edge-to-edge horizontal editorial poster, aspect ratio 1.91:1. Reference 1 gives the exact graphite filament atom, small amber nucleus and palette; reference 2 gives the spiral galaxy and its layered dusty blue-black photographic texture. Design a single optically coherent composition across the right two thirds: a glowing ember atom at the center of a much broader spiral star cloud, the fine amber molecular net gradually resolving into dust lanes and stars outward, like two scales visible through the same optical axis. Cosmic subject strongest near x=69%, y=48%. Deep near-black petrol blue background, subtle filament detail, richly tactile but restrained amber and old ivory, excellent dark-to-light contrast. Left side has calm black negative space with one perfectly typeset printed title reading exactly 'ESCALA' in very large warm-ivory high-contrast editorial serif capitals, aligned left, centered vertically around y=51%, with at least 9% safe margin to the left. Title must be legible as a small social thumbnail and must not touch the bright artwork. Under the title use just one short line of small but legible warm-gray typography reading exactly 'Del átomo al universo', in Spanish, with the accent on á. Keep both text lines within the central vertical 65% for wide crop safety. Sophisticated exhibition poster, no logos, no badges, no borders, no film-strip panels, no UI, no fake browser chrome. One canvas.
```

Edición de la bajada en ImageGen

```text
Edit the supplied Open Graph poster with a strictly localized typography correction. Replace exactly the subtitle 'Del átomo al universo' with 'Del átomo al omniverso' (the new last word is spelled o-m-n-i-v-e-r-s-o). Preserve the accent on á in átomo. Match the original warm-gray serif typeface, baseline, left alignment, weight and scale, allowing the slightly longer word to extend to the right. Preserve the original layout, art, palette, framing, aspect ratio, grain and main title 'ESCALA' as closely as possible. Only the subtitle wording changes.
```

## Primer concepto (archivo)


### La idea

**No es un paseo, es un ascenso de escala.** El visitante va siempre de lo más chico a lo más grande, en una sola dirección:

| # | Escala | Sujeto | Orden de magnitud |
|---|---|---|---|
| 1 | Materia | Un átomo | 10⁻¹⁰ m |
| 2 | Cuerpo | Un ser humano | 10⁰ m |
| 3 | Cuerpo celeste | La Tierra | 10⁷ m |
| 4 | Estructura | La galaxia | 10²¹ m |

Cada salto atraviesa distancias inmensas, y la transición tiene que hacerlas **sentir**: no un fundido ni un zoom amable, sino un **viaje exprés a la velocidad de la luz**. La cámara se aleja con violencia: aceleración, estelas de luz, desenfoque, temblor, un destello que satura a blanco y un frenado seco en la escena siguiente. Siempre hacia afuera, nunca hacia atrás.

El contraste es la clave: **calma absoluta en cada escena, violencia breve en cada salto.**

### Referencias

- **Estilo general:** OpenAI (las páginas de Astra, Sol, Luna) y SpaceX. Minimalismo, un solo sujeto, una sola luz, silencio visual.
- **Fotografía:** Omoi — [Eclipse Space](https://www.omoi.co/work/eclipse-space), las dos primeras piezas: el satélite contra la Tierra y el arco de la atmósfera sobre negro. Fotorrealismo de película, grano, teleobjetivo, espacio vacío, tipografía gigante condensada.
- **Transiciones:** MotionSites — [Alpine Home](https://motionsites.ai/design/alpine-home). La cámara entra en picada inclinada, con desenfoque de movimiento, y **atraviesa** el sujeto en lugar de hacer un fundido.
- **Átomo:** MotionSites — [Cognitra Feature](https://motionsites.ai/design/cognitra-feature). Malla poliédrica de nodos y líneas finas, como una red en 3D, con destellos de energía naranja adentro, rotando lento.

### Lenguaje visual

- **Imagen:** fotografía cinematográfica anamórfica, minimalista. Sujeto centrado con mucho espacio negativo, para que cada escena "quepa" en el centro de la siguiente durante el salto.
- **Paleta:**

  | Rol | Hex |
  |---|---|
  | Negro espacio | `#030508` |
  | Petróleo profundo | `#0B1A22` |
  | Oro cálido (acento, única luz) | `#E6BD8B` |
  | Brasa (energía) | `#FF8A3D` |
  | Hueso (texto) | `#F0ECE4` |

- **Luz:** una sola fuente cálida, rasante. El resto en sombra.
- **Textura:** grano de película sutil, halación suave, nada de nitidez digital "de render".
- **Tipografía:** títulos gigantes en sans condensada (en la línea de Eclipse Space); la escala (10⁻¹⁰ m) y los datos en monoespaciada chica.

### Ritmo en la página

- **Mucha pausa en cada escena:** movimiento ambiental lento (deriva, rotación), los textos aparecen.
- **Poco scroll para cada salto:** el salto ocurre en un tramo corto del scroll, así se siente exprés.
- **Capa de código sobre el video del salto:** aberración cromática y temblor según la velocidad del scroll, destello blanco en el pico y el contador de escala corriendo a toda velocidad.
- **Bajar el scroll** reproduce el salto al revés (hacia lo pequeño). Es gratis y debe sentirse igual de violento.

---

### Prompts de imágenes

Generar las 4 con **el mismo modelo** (sugerido: `gpt_image_2` en 2k y calidad alta, o `nano_banana_2` en 2k), formato **16:9**. La descripción de estilo va **idéntica** al principio de cada prompt: eso es lo que hace que las 4 parezcan un mismo mundo.

#### Descripción de estilo (repetir textual en cada prompt)

```
Cinematic minimalist photograph, shot on a large-format anamorphic cinema camera with a long telephoto lens. A single subject perfectly centered in the frame, surrounded by vast negative space. Deep black and dark teal palette (#030508, #0B1A22) with one single warm light source (#E6BD8B), everything else falling into shadow. Subtle 35mm film grain, soft halation around highlights, high dynamic range, quiet, monumental, contemplative mood. Photoreal, not CGI-looking. No text, no letters, no logos, no watermark, no UI. 16:9.
```

#### 1 · Átomo

```
<DESCRIPCIÓN DE ESTILO>
Subject: a single atom visualized as a delicate three-dimensional polyhedral lattice — a roughly spherical cloud of thin graphite lines and tiny glowing nodes, like a fine wireframe network, slightly irregular and organic at its edges. At its exact center, a small intense nucleus of molten ember-orange energy (#FF8A3D) with a few sparks of warm light flickering inside the lattice. Faint concentric orbital rings barely visible around it. Floating in deep black space. Macro photography feel, extremely shallow depth of field on the outer nodes.
```

#### 2 · Ser humano

```
<DESCRIPCIÓN DE ESTILO>
Subject: a lone human figure standing perfectly still in the exact center of an immense, flat salt desert at the blue hour just before sunrise, seen from very far away. The figure is small in the frame but clearly human, standing upright, facing the horizon, a thin warm rim of light along one side. A razor-thin glowing horizon line crosses the frame, the sky above fading from dark teal to black with a few faint stars, the salt crust below catching a mirror-like reflection of the figure. Absolute stillness and solitude.
```

#### 3 · La Tierra

```
<DESCRIPCIÓN DE ESTILO>
Subject: planet Earth seen from deep space, centered, mostly in night shadow. The sun is just behind its edge, so only a thin brilliant crescent of daylight and a razor-thin blue atmospheric arc glow along one limb, with the faint golden lights of cities scattered across the dark side. Cloud bands barely visible near the terminator. Seen with a long lens from far away, the planet small enough to sit comfortably in the center with black space all around it.
```

#### 4 · La galaxia

```
<DESCRIPCIÓN DE ESTILO>
Subject: a vast spiral galaxy seen from far outside it, tilted slightly toward the camera, centered in the frame. A warm golden-white core (#E6BD8B) glowing softly, delicate spiral arms of blue-white stars and dark dust lanes, faint pink star-forming regions along the arms. Countless distant background galaxies as tiny specks. Feels like a deep-field astrophotograph shot through a cinema lens: soft, grainy, majestic and silent.
```

#### Para que las escenas encajen

- **Sujeto siempre centrado.** En el salto, la escena anterior se reduce hacia el centro de la siguiente.
- **Si una sale con otro estilo**, regenerarla pasando una escena ya aprobada como imagen de referencia, para fijar el estilo.
- **Sin texto en la imagen:** la tipografía la pone la página.

---

### Prompts de los saltos (video)

Modelo: `seedance_2_0`, 16:9, 5 s, sin audio. **Imagen inicial** = la escena de origen (o, si esa escena tiene clip propio, su último cuadro real). **Imagen final** = la escena de destino. Hay un salto por cada par: átomo → humano, humano → Tierra, Tierra → galaxia.

```
Single continuous shot, no cuts. The camera violently accelerates straight backwards and away from <ORIGEN>, which shrinks into a point of light at the center of the frame. Space stretches into streaks of light rushing past the lens, intense motion blur, slight camera shake, chromatic fringing, a blinding white flash at peak velocity — a faster-than-light jump across an immense distance. Then a hard, sudden deceleration that settles perfectly still on <DESTINO>, centered. Always moving outward, never forward. Cinematic minimalist photography, deep black and dark teal with a single warm light, film grain. No text.
```

| Salto | `<ORIGEN>` | `<DESTINO>` |
|---|---|---|
| 1 | the glowing atom lattice | a lone human figure standing in the center of a vast salt desert at dawn |
| 2 | the lone human figure in the salt desert, the ground falling away below as the camera rockets up through the sky and atmosphere | planet Earth from deep space, a thin crescent of daylight and blue atmospheric arc |
| 3 | planet Earth | a vast spiral galaxy seen from far outside it |

**Costo estimado en Higgsfield:**

| Pieza | Borrador 720p | Final 1080p |
|---|---|---|
| 4 imágenes | ~10 créditos | (las mismas) |
| 3 saltos de 5 s | ~40 créditos | ~180 créditos |
| **Total con reintentos** | **~60** | **~220** |

Conviene hacer primero el borrador para aprobar los saltos y después el render final.
