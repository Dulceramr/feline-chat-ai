# 🐱💬 Feline Chat AI

Intérprete **lúdico** de conversaciones entre tu gato y tú. No es una traducción literal (los
gatos no tienen un idioma con significados fijos): interpreta señales reales —tipo de maullido,
contexto, lenguaje corporal— y las convierte en un chat divertido con la "personalidad" de tu gato.

PWA mobile-first construida con **React + TypeScript + Vite + Tailwind CSS v4**, instalable en el celular.

## Scripts

```bash
npm install
npm run dev        # servidor de desarrollo
npm run typecheck  # TypeScript (strict)
npm run build      # typecheck + build de producción (service worker y manifest)
npm run preview    # sirve el build (para probar la instalación como PWA)
npm run lint
```

> El micrófono sólo funciona en `localhost` o HTTPS. Para probar en el celular dentro de tu red
> usa un túnel HTTPS, o despliega el build (Vercel, Netlify...).

## Cómo funciona

1. **Empezar a grabar / Start Recording** → graba un único audio continuo con `MediaRecorder` y muestra una onda en vivo.
2. **Stop & Translate** → "Analizando audio con IA..." (simulado en el MVP).
3. La conversación aparece mensaje por mensaje con indicador de "Escribiendo...":
   - **Humano** (derecha): la transcripción — *"Hola Michi, ¿cómo estás?"*
   - **Gato** (izquierda), simple a la vista:
     - una cara de gato dibujada en SVG y animada, con señales reales para cada emoción (orejas,
       pupilas, párpados, bigotes, boca) y un emoji pequeño de acento (🍗, 🚪, 💢...)
     - cómo sonó el maullido: *"Miaaaau"*, *"Mrrp! 🎶"*, *"Grrrr... ¡MRAOOOW!"*
     - a veces, un texto corto "escrito por el gato": *te quiero ❤️😘*, *tengo hambre ☹️😩*, *mmmm grrr 😠*
     - la etiqueta de la emoción: `🤖 Hambriento`
   - **+** abre "¿Qué viste?": el humano agrega detalles de lenguaje corporal (ojos, orejas, cola,
     cuerpo). **Sólo se ofrecen señales coherentes con el sonido** (las del rango de familias permitido),
     y la app responde ✅ coincide o 💡 sugiere ajustar dentro de ese rango. Las señales de salud (ojos
     entrecerrados y tensos, postura encorvada) siempre están disponibles en una sección aparte, porque los
     gatos esconden el dolor; no cambian la emoción, sólo muestran el aviso de salud.
   - **ⓘ** abre el detalle: lo que midió la IA (duración, intensidad, tono) explicado en lenguaje
     sencillo, la señal real en la que se basa, la confianza y la familia emocional.
4. **✏️ Editar emoción / Edit mood** → el humano ajusta la emoción. El menú sólo ofrece la familia que detectó la IA
   y sus **familias vecinas** (ver abajo). El sonido no cambia (es lo que el gato dijo); cambia la
   interpretación. Se conserva `aiMood` para usar las correcciones como feedback con IA real.
5. **⚙️ Perfil del gato** → nombre y personalidad (Sassy/Dramático, Needy/Tierno, Normal), que cambia
   el tono de los textos. Se guarda en `localStorage`.

## Modelo emocional

Basado en la clasificación de vocalizaciones felinas (Moelk 1944; Brown et al. 1978), la melodía del
maullido (Schötz et al., Lund University: tono ascendente → contextos positivos, descendente → estrés),
el "ronroneo de petición" (McComb et al. 2009) y el modelo de emoción animal en dos ejes
(positivo/negativo × tranquilo/agitado; Mendl et al. 2010).

| Familia | Estados | Se puede corregir hacia |
|---|---|---|
| 😽 Social | Saludando, Cariñoso, Relajado | Juego y caza |
| 😼 Juego y caza | Juguetón, Modo cazador, Curioso | Social |
| 🙀 Peticiones | Hambriento, Quiere atención, Quiere salir o entrar | Malestar |
| 😿 Malestar | Estresado, Frustrado, Se siente solo | Peticiones, Defensivo, Salud |
| 😾 Defensivo | Molesto, Asustado, Amenazando | Malestar |
| 🩺 Atención a la salud | Posible molestia | Malestar |

Nunca se puede saltar de una familia positiva a Defensivo (p. ej. de "Amenazando" a "Cariñoso").

**Lenguaje corporal (+):** parpadeo lento (Humphrey et al. 2020), cola en alto (Cafazzo & Natoli 2009),
orejas/pupilas/cola/postura en miedo y agresión, y ojos entrecerrados / postura encorvada como posibles
indicadores de dolor (Feline Grimace Scale, Evangelista et al. 2019). Ver `src/data/bodySignals.ts`.

**Salud, con precaución:** el aviso 🩺 siempre está visible (no se esconde detrás de ⓘ), sugiere
consultar al veterinario si el sonido es nuevo o se repite, aclara que la app no diagnostica, y en esa
familia el gato no "escribe" textos en broma.

6. **📖 Diccionario corporal** (en el menú ☰ y desde la hoja del +) → todas las señales, con buscador,
   filtro por parte del cuerpo y, para cada una: qué puede significar, matices de contexto y qué hacer.
7. **☰ Historial** → cada conversación se guarda automáticamente en el navegador (`localStorage`, sólo
   texto, máximo 50). Desde el menú puedes empezar una nueva, abrir una anterior o borrarla.
   En iPad horizontal y escritorio el historial queda fijo a la izquierda; en teléfono y iPad vertical
   se abre con ☰.
8. **🌐 Español / English** → el idioma se elige en ⚙️ Ajustes y se aplica al instante. La primera vez
   se detecta el idioma del dispositivo. Los mensajes guardan referencias (qué sonido, qué texto del
   gato) en vez de frases, así que todo el historial se re-traduce al cambiar de idioma; sólo lo que
   dijo el humano queda como se transcribió.
9. **🐱🐱 Varios gatos** → tocando el nombre del gato arriba se abre "Tus gatos": cambiar de gato o
   agregar otro. Cada gato tiene nombre, personalidad, **color de pelo** (la carita animada se dibuja
   con ese color: naranja, gris, negro, blanco, crema, atigrado o tricolor) y su propio historial.
   Borrar un gato borra sus conversaciones. El perfil único de versiones anteriores pasa a ser el
   primer gato, con su historial. Cada gato se edita con ✏️ en esa lista.
10. **⚙️ Ajustes** (el engrane, o tu avatar en el menú ☰) → idioma y tu perfil: nombre (opcional) y
    tu avatar, dibujado en SVG (peinado, color de pelo, piel, lentes, fondo y 🎲 al azar). La app ya
    no carga imágenes de internet: todo funciona offline.

Si no hay micrófono o se niega el permiso, aparece "Probar con audio simulado".

## Estructura

```
src/
├── App.tsx                    # Orquesta estados: fase de grabación, chat, typing, modal
├── types.ts                   # Tipos compartidos (Message, Mood, Acoustics...)
├── i18n/
│   ├── ui.ts                  # Textos de la interfaz (es / en, tipados: si falta uno, no compila)
│   ├── I18nProvider.tsx       # Idioma actual, detección y guardado en localStorage
│   └── useI18n.ts             # useI18n(): t (textos), tr (datos { es, en }), time, date
├── hooks/
│   ├── useAudioRecorder.ts    # MediaRecorder + AnalyserNode (onda), temporizador, errores
│   ├── useCats.ts             # Varios gatos (perfil, color de pelo) y gato activo
│   ├── useUserProfile.ts      # Tu nombre y avatar
│   └── useConversations.ts    # Historial por gato en localStorage
├── services/translator.ts     # 👉 Punto de integración con la IA (hoy: mock)
├── data/
│   ├── moods.ts               # Emociones, familias, vecinas y correctionGroups()
│   ├── bodySignals.ts         # Señales del cuerpo, diccionario y evaluateSignals()
│   ├── catVoice.ts            # Sonidos por emoción (+ acústica y señal) y textos por personalidad
│   ├── catProfile.ts          # Personalidades, colores de pelo, gato por defecto
│   └── userProfile.ts         # Opciones del avatar de la persona y validación
└── components/
    ├── CatFace.tsx            # Cara de gato SVG animada (una por emoción)
    ├── BodySignalsSheet.tsx   # Hoja "¿Qué viste?" del botón +
    ├── BodyDictionarySheet.tsx # Diccionario corporal con buscador
    ├── ConversationList.tsx   # Historial (menú ☰ y barra lateral en iPad)
    ├── Drawer.tsx             # Menú lateral
    ├── Avatar.tsx             # Carita del gato (su color) o tu avatar
    ├── HumanFace.tsx          # Tu avatar en SVG
    ├── SettingsSheet.tsx      # Ajustes: idioma + tu perfil y editor de avatar
    ├── CatProfileSheet.tsx    # Agregar / editar / borrar un gato
    ├── CatSwitcherSheet.tsx   # "Tus gatos"
    ├── ChatMessage.tsx        # Burbujas humano/gato/separador + Edit mood + ⓘ
    ├── MoodInfoSheet.tsx      # Detalle "¿Por qué?" de cada interpretación
    ├── HealthNotice.tsx       # Aviso de salud prudente
    ├── BottomSheet.tsx        # Hoja inferior reutilizable
    ├── TypingIndicator.tsx
    ├── RecorderBar.tsx        # Barra inferior según la fase
    ├── Waveform.tsx           # Onda animada en <canvas>
```

## Conectar la IA real

Reemplaza el cuerpo de `translateConversation(audioBlob, profile)` en `src/services/translator.ts`
manteniendo el contrato `Promise<ScriptMessage[]>` (ver `src/types.ts`). Por cada maullido la IA
debería devolver `sound`, `acoustics`, `mood`, `confidence` y `signal`; `catText` puede generarlo
la IA o seguir saliendo de `CAT_TEXTS`.

⚠️ No pongas la API key en el frontend: envía el audio a un backend/función serverless
que llame a la IA.
