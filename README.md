# 🐱💬 Feline Chat AI

Intérprete **lúdico** de conversaciones entre tu gato y tú. No es una traducción literal (los
gatos no tienen un idioma con significados fijos): interpreta señales reales —tipo de maullido,
contexto, lenguaje corporal— y las convierte en un chat divertido con la "personalidad" de tu gato.

PWA mobile-first construida con **React + Vite + Tailwind CSS v4**, instalable en el celular.

## Scripts

```bash
npm install
npm run dev       # servidor de desarrollo
npm run build     # build de producción (genera el service worker y el manifest)
npm run preview   # sirve el build (para probar la instalación como PWA)
npm run lint
```

> El micrófono sólo funciona en `localhost` o HTTPS. Para probar en el celular dentro de tu red
> usa `npm run dev -- --host` con un túnel HTTPS, o despliega el build (Vercel, Netlify...).

## Flujo del MVP

1. **Start Recording** → graba un único audio continuo con `MediaRecorder` y muestra una onda en vivo.
2. **Stop & Translate** → "Analizando audio con IA..." (simulado).
3. La conversación aparece mensaje por mensaje con indicador de "Escribiendo...":
   humano a la derecha (transcripción), gato a la izquierda (emoji + interpretación + la señal real que la justifica).
4. **✏️ Edit mood** → el humano corrige el estado de ánimo; el mensaje cambia y queda marcado como corregido
   (se guarda `aiMood` para usarlo como feedback cuando haya IA real).
5. **⚙️ Perfil del gato** → nombre y personalidad (Sassy/Dramático, Needy/Tierno, Normal). Se guarda en `localStorage`.

Si no hay micrófono o se niega el permiso, aparece "Probar con audio simulado".

## Estructura

```
src/
├── App.jsx                    # Orquesta estados: fase de grabación, chat, typing, modal
├── hooks/useAudioRecorder.js  # MediaRecorder + AnalyserNode (onda), temporizador, errores
├── services/translator.js     # 👉 Punto de integración con la IA (hoy: mock)
├── data/
│   ├── catProfile.js          # Moods, personalidades, avatares DiceBear
│   └── catLines.js            # Frases por personalidad × mood + señal real
└── components/
    ├── Avatar.jsx             # DiceBear con fallback a emoji offline
    ├── ChatMessage.jsx        # Burbujas humano/gato/separador + Edit mood
    ├── TypingIndicator.jsx
    ├── RecorderBar.jsx        # Barra inferior según la fase
    ├── Waveform.jsx           # Onda animada en <canvas>
    └── SettingsModal.jsx      # Bottom sheet del perfil
```

## Conectar la IA real

Reemplaza el cuerpo de `translateConversation(audioBlob, profile)` en `src/services/translator.js`
manteniendo el contrato: debe devolver `Promise<Message[]>` con
`{ id, sender: 'human' | 'cat', text, mood?, signal? }`.

⚠️ No pongas la API key en el frontend: envía el audio a un backend/función serverless
que llame a la IA.
