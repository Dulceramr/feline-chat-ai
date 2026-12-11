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

1. **Start Recording** → graba un único audio continuo con `MediaRecorder` y muestra una onda en vivo.
2. **Stop & Translate** → "Analizando audio con IA..." (simulado en el MVP).
3. La conversación aparece mensaje por mensaje con indicador de "Escribiendo...":
   - **Humano** (derecha): la transcripción — *"Hola Michi, ¿cómo estás?"*
   - **Gato** (izquierda):
     - cómo sonó el maullido: *"Miaaaau"*, *"Mrrp! 🎶"*, *"Grrrr... ¡Ffffff!"*
     - un emoji de gato grande con la emoción: 😽 saludando, 😻 cariñoso, 😾 enojado, 🙀 hambriento...
     - a veces, un texto corto "escrito por el gato": *te quiero ❤️😘*, *tengo hambre ☹️😩*, *mmmm grrr 😠*
     - lo que midió la IA: duración, intensidad y si el tono sube o baja, más la señal real que lo explica
     - la emoción detectada con su confianza: `🤖 Enojado · 82%`
4. **✏️ Edit mood** → el humano ajusta la emoción, **sólo dentro de la misma familia** que detectó la IA:
   - Positivas: Saludando, Contento, Cariñoso, Juguetón
   - Negativas: Hambriento, Triste, Frustrado, Enojado

   De "Enojado" se puede pasar a "Frustrado" o "Triste", pero nunca a "Cariñoso". El sonido no cambia
   (es lo que el gato dijo); cambia la interpretación. Se conserva `aiMood` para usar las correcciones
   como feedback cuando haya IA real.
5. **⚙️ Perfil del gato** → nombre y personalidad (Sassy/Dramático, Needy/Tierno, Normal), que cambia
   el tono de los textos. Se guarda en `localStorage`.

Si no hay micrófono o se niega el permiso, aparece "Probar con audio simulado".

## Estructura

```
src/
├── App.tsx                    # Orquesta estados: fase de grabación, chat, typing, modal
├── types.ts                   # Tipos compartidos (Message, Mood, Acoustics...)
├── hooks/useAudioRecorder.ts  # MediaRecorder + AnalyserNode (onda), temporizador, errores
├── services/translator.ts     # 👉 Punto de integración con la IA (hoy: mock)
├── data/
│   ├── moods.ts               # Emociones, emojis, familias y allowedCorrections()
│   ├── catVoice.ts            # Sonidos por emoción (+ acústica y señal) y textos por personalidad
│   └── catProfile.ts          # Personalidades, perfil por defecto, avatares DiceBear
└── components/
    ├── Avatar.tsx             # DiceBear con fallback a emoji offline
    ├── ChatMessage.tsx        # Burbujas humano/gato/separador + Edit mood
    ├── TypingIndicator.tsx
    ├── RecorderBar.tsx        # Barra inferior según la fase
    ├── Waveform.tsx           # Onda animada en <canvas>
    └── SettingsModal.tsx      # Bottom sheet del perfil
```

## Conectar la IA real

Reemplaza el cuerpo de `translateConversation(audioBlob, profile)` en `src/services/translator.ts`
manteniendo el contrato `Promise<ScriptMessage[]>` (ver `src/types.ts`). Por cada maullido la IA
debería devolver `sound`, `acoustics`, `mood`, `confidence` y `signal`; `catText` puede generarlo
la IA o seguir saliendo de `CAT_TEXTS`.

⚠️ No pongas la API key en el frontend: envía el audio a un backend/función serverless
que llame a la IA.
