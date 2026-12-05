import type { Lang } from '../i18n';

type L = Record<Lang, string>;
export interface Cat { id: string; name: L; icon: string }
export interface Tool { slug: string; cat: string; name: L; desc: L; kw: string; ready: boolean }

// Lucide-style icon paths (24x24, stroke).
export const cats: Cat[] = [
  { id: 'qr', name: { es: 'QR y códigos', en: 'QR & codes' }, icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3' },
  { id: 'security', name: { es: 'Seguridad', en: 'Security' }, icon: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4' },
  { id: 'dev', name: { es: 'Desarrollo', en: 'Developer' }, icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16' },
  { id: 'text', name: { es: 'Texto y tipografía', en: 'Text & type' }, icon: 'M4 7V5h16v2M9 19h6M12 5v14' },
  { id: 'color', name: { es: 'Color', en: 'Colour' }, icon: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H16a2 2 0 0 0-1.4 3.4A1.6 1.6 0 0 1 12 21zM7.5 11.5h.01M10.5 7.5h.01M15.5 8.5h.01' },
  { id: 'image', name: { es: 'Imágenes', en: 'Images' }, icon: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01' },
  { id: 'social', name: { es: 'Redes sociales', en: 'Social media' }, icon: 'M4 4h16v16H4zM4 12h16M12 4v16' },
  { id: 'pdf', name: { es: 'PDF', en: 'PDF' }, icon: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h4' },
  { id: 'media', name: { es: 'Audio y video', en: 'Audio & video' }, icon: 'M3 6h12v12H3zM15 10l6-3v10l-6-3' },
  { id: 'calc', name: { es: 'Calculadoras', en: 'Calculators' }, icon: 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01' },
  { id: 'misc', name: { es: 'Varios', en: 'Misc' }, icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6' },
  { id: 'nerd', name: { es: 'Rarezas', en: 'Oddities' }, icon: 'M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z' },
];

type Row = [slug: string, cat: string, es: string, en: string, des: string, den: string, kw?: string];

const rows: Row[] = [
  // ── QR & codes
  ['qr-code', 'qr', 'Generador de QR', 'QR code generator', 'QR con estilo: formas, colores, degradados, logo y marcos. Enlaces, WiFi, contactos y más.', 'Styled QR codes: shapes, colours, gradients, logo and frames. Links, WiFi, contacts and more.', 'qr wifi vcard whatsapp sms email url logo marco frame'],
  ['qr-reader', 'qr', 'Lector de QR', 'QR code reader', 'Leé un QR desde la cámara, una imagen o el portapapeles.', 'Scan a QR code from your camera, an image or the clipboard.', 'scan escanear camara camera'],
  ['barcode', 'qr', 'Códigos de barras', 'Barcode generator', 'EAN, UPC, Code 128, Data Matrix, Aztec, PDF417 y más de 100 formatos.', 'EAN, UPC, Code 128, Data Matrix, Aztec, PDF417 and 100+ formats.', 'ean upc code128 datamatrix aztec pdf417 barras'],

  // ── Security
  ['password', 'security', 'Generador de contraseñas', 'Password generator', 'Contraseñas con los requisitos que necesites, de a una o en lote.', 'Passwords with the rules you need, one or in bulk.', 'password contraseña clave segura random'],
  ['passphrase', 'security', 'Generador de frases', 'Passphrase generator', 'Frases de varias palabras, fáciles de recordar y difíciles de adivinar.', 'Multi-word phrases, easy to remember and hard to guess.', 'diceware palabras words'],
  ['password-strength', 'security', 'Probador de contraseñas', 'Password strength tester', 'Qué tan fuerte es tu contraseña y cuánto tardarían en romperla. No sale de tu navegador.', 'How strong your password is and how long it would take to crack. Never leaves your browser.', 'entropia entropy check fuerza seguridad'],
  ['hash', 'security', 'Generador de hash', 'Hash generator', 'MD5, SHA-1, SHA-256, SHA-384, SHA-512 y HMAC de texto o archivos.', 'MD5, SHA-1, SHA-256, SHA-384, SHA-512 and HMAC of text or files.', 'md5 sha sha256 hmac checksum'],
  ['bcrypt', 'security', 'Bcrypt', 'Bcrypt', 'Generá y verificá hashes bcrypt.', 'Generate and verify bcrypt hashes.', 'hash password'],
  ['token', 'security', 'Generador de tokens', 'Token generator', 'Claves y secretos aleatorios en hex, base64, base64url o alfanumérico.', 'Random keys and secrets in hex, base64, base64url or alphanumeric.', 'secret api key random'],
  ['cipher', 'security', 'Cifrados clásicos', 'Classical ciphers', 'César, ROT13, Vigenère, Atbash y más. Cifrá, descifrá o detectá automáticamente.', 'Caesar, ROT13, Vigenère, Atbash and more. Encode, decode or auto-detect.', 'caesar rot13 vigenere atbash cifrado'],

  // ── Dev
  ['json', 'dev', 'Formateador JSON', 'JSON formatter', 'Formateá, minificá, validá y explorá JSON como árbol.', 'Format, minify, validate and explore JSON as a tree.', 'json pretty validate minify tree'],
  ['data-converter', 'dev', 'JSON ↔ YAML ↔ CSV ↔ XML', 'JSON ↔ YAML ↔ CSV ↔ XML', 'Convertí datos entre JSON, YAML, CSV, TOML y XML.', 'Convert data between JSON, YAML, CSV, TOML and XML.', 'yaml yml csv xml toml convert'],
  ['encoding', 'dev', 'Codificadores', 'Encoders', 'Base64, URL, entidades HTML, hex, binario y Unicode escapado.', 'Base64, URL, HTML entities, hex, binary and escaped Unicode.', 'base64 url encode decode html entities hex'],
  ['jwt', 'dev', 'Decodificador JWT', 'JWT decoder', 'Header, payload, claims y expiración de un JWT.', 'A JWT\'s header, payload, claims and expiry.', 'token jwt decode'],
  ['regex', 'dev', 'Probador de regex', 'Regex tester', 'Probá expresiones regulares con resaltado, grupos y reemplazo.', 'Test regular expressions with highlighting, groups and replace.', 'regexp expresion regular'],
  ['cron', 'dev', 'Constructor de cron', 'Cron builder', 'Armá una expresión cron campo por campo o decodificá una.', 'Build a cron expression field by field or decode one.', 'crontab schedule'],
  ['http-status', 'dev', 'Códigos HTTP', 'HTTP status codes', 'Todos los códigos de estado HTTP con su significado.', 'Every HTTP status code with its meaning.', '404 500 status code'],
  ['meta-tags', 'dev', 'Generador de meta tags', 'Meta tag generator', 'Meta tags, Open Graph y Twitter Card con vista previa.', 'Meta tags, Open Graph and Twitter Card with preview.', 'seo og opengraph twitter'],
  ['request-builder', 'dev', 'Constructor de requests', 'Request builder', 'Armá una request y obtené cURL, fetch, Python o HTTPie.', 'Compose a request and get cURL, fetch, Python or HTTPie.', 'curl fetch http api'],
  ['uuid', 'dev', 'Generador de UUID', 'UUID generator', 'UUID v4 y v7, ULID y Nano ID, en lote.', 'UUID v4 and v7, ULID and Nano ID, in bulk.', 'guid ulid nanoid id'],
  ['code-formatter', 'dev', 'Formatear código', 'Code formatter', 'Embellecé o minificá JS, TS, CSS, HTML, SQL y más.', 'Beautify or minify JS, TS, CSS, HTML, SQL and more.', 'prettier minify beautify javascript css html sql'],
  ['css-generators', 'dev', 'Generadores CSS', 'CSS generators', 'Sombras, bordes redondeados, glassmorphism y clip-path.', 'Shadows, border radius, glassmorphism and clip-path.', 'box shadow glass border radius clip path'],
  ['tailwind-cheatsheet', 'dev', 'Referencia de Tailwind', 'Tailwind cheat sheet', 'Las clases de Tailwind y su CSS, con búsqueda.', 'Tailwind classes and their CSS, searchable.', 'tailwind css classes'],
  ['gitignore', 'dev', 'Generador de .gitignore', '.gitignore generator', 'Combiná plantillas para tu stack.', 'Combine templates for your stack.', 'git ignore'],
  ['robots-sitemap', 'dev', 'robots.txt y sitemap', 'robots.txt & sitemap', 'Generá robots.txt y sitemap.xml.', 'Generate robots.txt and sitemap.xml.', 'seo robots sitemap'],
  ['chmod', 'dev', 'Calculadora chmod', 'Chmod calculator', 'Permisos Unix en octal y simbólico.', 'Unix permissions in octal and symbolic.', 'permisos permissions linux'],
  ['mock-data', 'dev', 'Datos falsos', 'Mock data', 'Generá datos de prueba en JSON, CSV o SQL.', 'Generate test data as JSON, CSV or SQL.', 'fake faker test data'],
  ['user-agent', 'dev', 'Info del navegador', 'Browser info', 'Tu user agent, pantalla, idioma, IP y capacidades.', 'Your user agent, screen, language, IP and capabilities.', 'ip user agent browser navegador'],

  // ── Text & type
  ['word-counter', 'text', 'Contador de palabras', 'Word counter', 'Palabras, caracteres, oraciones, densidad y tiempo de lectura.', 'Words, characters, sentences, density and reading time.', 'caracteres characters count contar'],
  ['case-converter', 'text', 'Mayúsculas y minúsculas', 'Case converter', 'MAYÚSCULAS, minúsculas, Título, camelCase, snake_case, slug y más.', 'UPPER, lower, Title, camelCase, snake_case, slug and more.', 'camel snake kebab slug upper lower'],
  ['text-scratchpad', 'text', 'Bloc de texto', 'Text scratchpad', 'Ordenar, quitar duplicados, buscar y reemplazar, limpiar y más.', 'Sort, dedupe, find and replace, trim and more.', 'sort ordenar duplicados lines lineas reemplazar'],
  ['text-diff', 'text', 'Comparar textos', 'Text diff', 'Diferencias entre dos textos, por línea, palabra o carácter.', 'Differences between two texts by line, word or character.', 'diff compare comparar'],
  ['markdown-editor', 'text', 'Editor Markdown', 'Markdown editor', 'Escribí en Markdown sin distracciones, con vista previa y exportación.', 'Distraction-free Markdown writing with preview and export.', 'md html writer'],
  ['document-converter', 'text', 'Conversor de documentos', 'Document converter', 'Markdown, HTML, Word y texto plano entre sí.', 'Markdown, HTML, Word and plain text.', 'docx word html markdown'],
  ['lorem-ipsum', 'text', 'Lorem ipsum', 'Lorem ipsum', 'Texto de relleno en párrafos, oraciones o palabras.', 'Placeholder text in paragraphs, sentences or words.', 'placeholder dummy'],
  ['large-type', 'text', 'Texto gigante', 'Large type', 'Mostrá un texto en pantalla completa, bien grande.', 'Show text full screen, really big.', 'big fullscreen'],
  ['glyph-browser', 'text', 'Glifos Unicode', 'Unicode glyphs', 'Buscá y copiá símbolos, flechas, emojis y caracteres.', 'Search and copy symbols, arrows, emoji and characters.', 'unicode simbolos symbols emoji'],
  ['font-explorer', 'text', 'Explorador de fuentes', 'Font explorer', 'Abrí un archivo de fuente y mirá sus glifos, métricas y datos.', 'Open a font file and inspect glyphs, metrics and data.', 'ttf otf woff font'],
  ['fancy-text', 'text', 'Letras para redes', 'Fancy text', 'Texto con letras especiales para bios y publicaciones.', 'Text with special letters for bios and posts.', 'instagram bio fuentes fonts'],
  ['line-height', 'text', 'Interlineado', 'Line height calculator', 'Interlineado óptimo según tamaño y ancho de línea.', 'Optimal line height for size and measure.', 'tipografia typography'],
  ['type-units', 'text', 'Unidades tipográficas', 'Type units', 'px, rem, em, pt, pica y mm.', 'px, rem, em, pt, pica and mm.', 'px rem em pt'],
  ['paper-sizes', 'text', 'Tamaños de papel', 'Paper sizes', 'A, B, C, carta, legal y más, en mm, pulgadas y píxeles.', 'A, B, C, letter, legal and more, in mm, inches and pixels.', 'a4 letter carta oficio'],

  // ── Colour
  ['color-atlas', 'color', 'Atlas de color', 'Colour atlas', 'Todo sobre un color en una sola página.', 'Everything about one colour on one page.', 'color hex info'],
  ['color', 'color', 'Conversor de colores', 'Colour converter', 'HEX, RGB, HSL, HWB, OKLCH, LAB y CMYK.', 'HEX, RGB, HSL, HWB, OKLCH, LAB and CMYK.', 'hex rgb hsl oklch cmyk'],
  ['contrast', 'color', 'Contraste', 'Contrast checker', 'Contraste WCAG y APCA entre texto y fondo.', 'WCAG and APCA contrast between text and background.', 'wcag accesibilidad accessibility apca'],
  ['color-blindness', 'color', 'Simulador de daltonismo', 'Colour blindness simulator', 'Cómo ven tus colores e imágenes las personas daltónicas.', 'How people with colour blindness see your colours and images.', 'daltonismo protanopia deuteranopia'],
  ['gradient', 'color', 'Generador de degradados', 'Gradient generator', 'Degradados lineales, radiales, cónicos y mesh, con CSS.', 'Linear, radial, conic and mesh gradients, with CSS.', 'gradient css mesh'],
  ['harmony', 'color', 'Armonías de color', 'Colour harmonies', 'Complementarios, análogos, tríadas y más.', 'Complementary, analogous, triadic and more.', 'harmony complementario'],
  ['palette-generator', 'color', 'Generador de paletas', 'Palette generator', 'Paletas armónicas con bloqueo y exportación.', 'Harmonious palettes with locking and export.', 'paleta palette'],
  ['palette-collection', 'color', 'Colección de paletas', 'Palette collection', 'Paletas curadas listas para copiar.', 'Curated palettes ready to copy.', 'paletas palettes'],
  ['palette-extractor', 'color', 'Extraer paleta', 'Palette extractor', 'Sacá la paleta de colores de una imagen.', 'Pull the colour palette from an image.', 'imagen image colores'],
  ['pixel-picker', 'color', 'Gotero de imagen', 'Pixel picker', 'Tomá colores de una imagen con lupa.', 'Sample colours from an image with a loupe.', 'eyedropper gotero'],
  ['tailwind-shades', 'color', 'Escalas para Tailwind', 'Tailwind shades', 'Generá la escala 50–950 de un color.', 'Generate a 50–950 scale from one colour.', 'tailwind scale'],

  // ── Images
  ['image-atlas', 'image', 'Atlas de imagen', 'Image atlas', 'Todo sobre una imagen: dimensiones, EXIF, colores, histograma.', 'Everything about an image: size, EXIF, colours, histogram.', 'exif info metadata'],
  ['image-compressor', 'image', 'Comprimir imágenes', 'Image compressor', 'Reducí el peso de JPG, PNG, WebP y AVIF en lote.', 'Shrink JPG, PNG, WebP and AVIF in bulk.', 'compress comprimir optimizar'],
  ['image-converter', 'image', 'Convertir imágenes', 'Image converter', 'HEIC, SVG, WebP, AVIF, JPEG XL, TIFF, ICO y más, con tamaño, rotación y lote.', 'HEIC, SVG, WebP, AVIF, JPEG XL, TIFF, ICO and more, with resizing, rotation and batch.', 'webp png jpg avif ico heic svg tiff jxl gif bmp resize convertir'],
  ['image-resizer', 'image', 'Redimensionar y recortar', 'Resize & crop', 'Cambiá el tamaño, recortá, rotá y espejá.', 'Resize, crop, rotate and flip.', 'resize crop rotate'],
  ['favicon', 'image', 'Generador de favicons', 'Favicon generator', 'Todos los tamaños de favicon desde una imagen, con ICO y manifest.', 'Every favicon size from one image, with ICO and manifest.', 'favicon ico apple touch'],
  ['image-clipper', 'image', 'Recortar transparencias', 'Trim transparency', 'Quitá los bordes transparentes de un PNG.', 'Trim transparent edges from a PNG.', 'trim png'],
  ['image-deskew', 'image', 'Enderezar imagen', 'Image de-skewer', 'Corregí la perspectiva marcando las esquinas.', 'Fix perspective by picking the corners.', 'perspectiva perspective scan'],
  ['image-dither', 'image', 'Dithering', 'Image ditherer', 'Reducí una imagen a pocos colores con tramado.', 'Reduce an image to few colours with dithering.', 'dither retro'],
  ['image-mask', 'image', 'Recortar con formas', 'Image masker', 'Recortá imágenes en círculo, estrella, hexágono y más.', 'Cut images into circles, stars, hexagons and more.', 'mask shape circulo'],
  ['image-splitter', 'image', 'Dividir imagen', 'Image splitter', 'Partí una imagen en mosaicos.', 'Split an image into tiles.', 'grid tiles split'],
  ['image-stitcher', 'image', 'Unir imágenes', 'Image stitcher', 'Combiná varias imágenes en una, en fila, columna o grilla.', 'Combine images into one, in row, column or grid.', 'collage merge combine'],
  ['image-tracer', 'image', 'Imagen a SVG', 'Image to SVG', 'Vectorizá imágenes a SVG.', 'Trace raster images to SVG.', 'vector trace svg'],
  ['exif-stripper', 'image', 'Borrar metadatos', 'Metadata stripper', 'Quitá EXIF y GPS de tus fotos.', 'Strip EXIF and GPS from your photos.', 'exif gps privacidad privacy'],
  ['paste-image', 'image', 'Pegar imagen', 'Paste image', 'Pegá una imagen del portapapeles y descargala.', 'Paste an image from the clipboard and download it.', 'clipboard portapapeles screenshot'],
  ['placeholder', 'image', 'Imágenes de relleno', 'Placeholder images', 'Placeholders con tamaño, color y texto.', 'Placeholders with size, colour and text.', 'placeholder dummy'],
  ['svg-optimizer', 'image', 'Optimizar SVG', 'SVG optimiser', 'Limpiá y minificá archivos SVG.', 'Clean and minify SVG files.', 'svgo minify'],
  ['image-base64', 'image', 'Imagen a Base64', 'Image to Base64', 'Convertí imágenes en data URI para CSS o HTML.', 'Turn images into data URIs for CSS or HTML.', 'data uri base64'],
  ['artwork-noise', 'image', 'Ruido para ilustraciones', 'Artwork noise', 'Agregá grano y ruido de color a tus imágenes.', 'Add grain and colour noise to images.', 'grain noise grano'],
  ['image-filters', 'image', 'Filtros y ajustes', 'Filters & adjustments', 'Brillo, contraste, saturación, desenfoque y más.', 'Brightness, contrast, saturation, blur and more.', 'filtros brillo blur'],

  // ── Social
  ['social-cropper', 'social', 'Recorte para redes', 'Social cropper', 'Recortá para Instagram, TikTok, X, YouTube, LinkedIn y más.', 'Crop for Instagram, TikTok, X, YouTube, LinkedIn and more.', 'instagram tiktok story crop'],
  ['matte', 'social', 'Fondo cuadrado', 'Square matte', 'Poné imágenes no cuadradas sobre un fondo cuadrado.', 'Place non-square images on a square matte.', 'instagram square'],
  ['carousel-splitter', 'social', 'Carrusel continuo', 'Seamless carousel', 'Dividí una imagen panorámica en un carrusel de Instagram.', 'Split a wide image into an Instagram carousel.', 'instagram carrusel panoramic'],
  ['watermark', 'social', 'Marca de agua', 'Watermarker', 'Agregá texto o logo como marca de agua, en lote.', 'Add text or logo watermarks, in bulk.', 'watermark logo'],

  // ── PDF
  ['pdf-organizer', 'pdf', 'Organizar PDF', 'PDF organiser', 'Uní, dividí, reordená y borrá páginas.', 'Merge, split, reorder and delete pages.', 'merge split unir dividir'],
  ['images-to-pdf', 'pdf', 'Imágenes a PDF', 'Images to PDF', 'Convertí imágenes en un PDF.', 'Turn images into a PDF.', 'jpg png pdf'],
  ['pdf-to-images', 'pdf', 'PDF a imágenes', 'PDF to images', 'Exportá las páginas como PNG o JPG.', 'Export pages as PNG or JPG.', 'pdf png jpg'],
  ['pdf-rotate', 'pdf', 'Rotar y recortar PDF', 'Rotate & crop PDF', 'Rotá o recortá páginas o el documento entero.', 'Rotate or crop pages or the whole document.', 'rotate crop'],
  ['pdf-page-numbers', 'pdf', 'Numerar páginas', 'Page numbers', 'Agregá números de página o sellos.', 'Add page numbers or stamps.', 'numeros stamp'],
  ['pdf-compressor', 'pdf', 'Comprimir PDF', 'PDF compressor', 'Reducí el peso de un PDF.', 'Shrink PDF file size.', 'compress'],
  ['pdf-sign', 'pdf', 'Firmar PDF', 'Sign PDF', 'Dibujá tu firma y ponela en el documento.', 'Draw your signature and place it on the document.', 'firma signature'],
  ['pdf-preflight', 'pdf', 'Revisión de imprenta', 'PDF preflight', 'Analizá un PDF: tamaños, fuentes, imágenes y metadatos.', 'Analyse a PDF: sizes, fonts, images and metadata.', 'print imprenta'],
  ['pdf-imposer', 'pdf', 'Imposición', 'Print imposer', 'Cuadernillos, N-up y zines listos para imprimir.', 'Booklets, N-up and zines ready to print.', 'booklet zine imposicion'],
  ['pdf-metadata', 'pdf', 'Metadatos PDF', 'PDF metadata', 'Mirá y editá título, autor y más.', 'View and edit title, author and more.', 'metadata autor'],

  // ── Audio & video
  ['media-atlas', 'media', 'Atlas de audio y video', 'Media atlas', 'Todo sobre un archivo de audio o video.', 'Everything about an audio or video file.', 'info codec duracion'],
  ['audio-trimmer', 'media', 'Recortar audio', 'Audio trimmer', 'Cortá y aplicá fundidos, exportá en WAV.', 'Cut and fade audio, export as WAV.', 'cut mp3 wav'],
  ['audio-normalizer', 'media', 'Normalizar audio', 'Audio normaliser', 'Igualá el volumen de un audio.', 'Even out audio loudness.', 'volumen loudness'],
  ['audio-extractor', 'media', 'Extraer audio', 'Audio extractor', 'Sacá el audio de un video.', 'Extract the audio from a video.', 'mp4 audio'],
  ['waveform', 'media', 'Forma de onda', 'Waveform generator', 'Dibujá la forma de onda de un audio en PNG o SVG.', 'Render an audio waveform as PNG or SVG.', 'waveform onda'],
  ['voice-recorder', 'media', 'Grabadora de voz', 'Voice recorder', 'Grabá notas de voz en el navegador.', 'Record voice memos in the browser.', 'microfono mic record'],
  ['screen-recorder', 'media', 'Grabar pantalla', 'Screen recorder', 'Grabá tu pantalla con audio del sistema y micrófono.', 'Record your screen with system and mic audio.', 'screen record'],
  ['video-to-gif', 'media', 'Video a GIF', 'Video to GIF', 'Convertí un fragmento de video en GIF.', 'Turn a video clip into a GIF.', 'gif'],
  ['video-trimmer', 'media', 'Recortar video', 'Video trimmer', 'Cortá el inicio y el final de un video.', 'Cut the start and end of a video.', 'cut trim'],
  ['video-muter', 'media', 'Silenciar video', 'Video muter', 'Quitá el audio de un video.', 'Remove the audio from a video.', 'mute'],
  ['frame-extractor', 'media', 'Extraer fotogramas', 'Frame extractor', 'Capturas y hojas de contacto de un video.', 'Stills and contact sheets from a video.', 'frames screenshot'],
  ['subtitle-converter', 'media', 'Conversor de subtítulos', 'Subtitle converter', 'Convertí, desplazá y reescalá SRT y VTT.', 'Convert, shift and rescale SRT and VTT.', 'srt vtt'],
  ['timecode', 'media', 'Calculadora de timecode', 'Timecode calculator', 'Sumá y restá timecodes, con drop-frame.', 'Add and subtract timecodes, drop-frame aware.', 'smpte fps'],

  // ── Calculators
  ['scientific-calculator', 'calc', 'Calculadora científica', 'Scientific calculator', 'Calculadora completa con historial.', 'Full calculator with history.', 'calculadora calculator'],
  ['graph-calculator', 'calc', 'Graficadora', 'Graph calculator', 'Graficá funciones matemáticas.', 'Plot mathematical functions.', 'plot grafico funcion'],
  ['number-base', 'calc', 'Bases numéricas', 'Number bases', 'Binario, octal, decimal, hexadecimal y cualquier base.', 'Binary, octal, decimal, hex and any base.', 'binary hex octal binario'],
  ['unit-converter', 'calc', 'Conversor de unidades', 'Unit converter', 'Longitud, peso, temperatura, volumen, datos y más.', 'Length, weight, temperature, volume, data and more.', 'metros km millas kg celsius'],
  ['timestamp', 'calc', 'Fechas y timestamps', 'Dates & timestamps', 'Timestamps Unix, sumar o restar fechas y zonas horarias.', 'Unix timestamps, date arithmetic and time zones.', 'epoch fecha date time zona'],
  ['date-diff', 'calc', 'Diferencia entre fechas', 'Date difference', 'Días entre fechas, edad exacta y días hábiles.', 'Days between dates, exact age and business days.', 'edad age dias'],
  ['percentage', 'calc', 'Porcentajes', 'Percentages', 'X% de Y, aumentos, descuentos y variaciones.', 'X% of Y, increases, discounts and changes.', 'porcentaje percent descuento'],
  ['currency', 'calc', 'Conversor de monedas', 'Currency converter', 'Cotizaciones actualizadas de más de 30 monedas.', 'Up-to-date rates for 30+ currencies.', 'dolar euro peso cotizacion'],
  ['loan', 'calc', 'Préstamos e interés', 'Loans & interest', 'Cuotas, interés compuesto y tabla de amortización.', 'Payments, compound interest and amortisation table.', 'interes prestamo cuota'],
  ['bmi', 'calc', 'IMC y salud', 'BMI & health', 'Índice de masa corporal y calorías diarias.', 'Body mass index and daily calories.', 'imc bmi calorias'],
  ['tip', 'calc', 'Propina y dividir cuenta', 'Tip & split', 'Calculá la propina y cuánto paga cada uno.', 'Work out the tip and each person\'s share.', 'propina split'],
  ['aspect-ratio', 'calc', 'Relación de aspecto', 'Aspect ratio', 'Calculá dimensiones manteniendo la proporción.', 'Calculate dimensions keeping the ratio.', '16:9 ratio'],

  // ── Misc
  ['random', 'misc', 'Sorteos y azar', 'Random & raffles', 'Números al azar, dados, moneda, ruleta y sorteos de una lista.', 'Random numbers, dice, coin, wheel and list picker.', 'sorteo dados dice coin ruleta raffle'],
  ['stopwatch', 'misc', 'Cronómetro y temporizador', 'Stopwatch & timer', 'Cronómetro con vueltas, temporizador y pomodoro.', 'Stopwatch with laps, timer and pomodoro.', 'pomodoro timer cronometro'],
  ['world-clock', 'misc', 'Reloj mundial', 'World clock', 'La hora en varias ciudades y buscador de reuniones.', 'Time in multiple cities and meeting planner.', 'zona horaria timezone'],
  ['counter', 'misc', 'Contador', 'Tally counter', 'Contador de clics con varios contadores.', 'Click counter with multiple tallies.', 'tally contador'],
  ['speed-test', 'misc', 'Test de velocidad', 'Speed test', 'Medí tu conexión: bajada, latencia y jitter.', 'Measure download, latency and jitter.', 'internet velocidad ping'],
  ['screen-test', 'misc', 'Test de pantalla', 'Screen test', 'Píxeles muertos, colores y sangrado de luz.', 'Dead pixels, colours and backlight bleed.', 'pixel monitor'],
  ['keyboard-test', 'misc', 'Test de teclado', 'Keyboard tester', 'Probá todas las teclas de tu teclado.', 'Test every key on your keyboard.', 'teclado keys'],
  ['recipe-table', 'misc', 'Recetas en tabla', 'Recipe table', 'Escribí una receta como tabla de ingeniero y escalá porciones.', 'Write a recipe as an engineer\'s table and scale servings.', 'receta cocina recipe'],

  // ── Oddities
  ['morse', 'nerd', 'Código Morse', 'Morse code', 'Codificá, decodificá y escuchá Morse.', 'Encode, decode and play Morse.', 'morse sos'],
  ['braille', 'nerd', 'Braille', 'Braille', 'Convertí texto a celdas Braille.', 'Turn text into Braille cells.', 'braille'],
  ['nato', 'nerd', 'Alfabeto fonético', 'NATO phonetic', 'Texto a alfabeto OTAN o DIN 5009.', 'Text to NATO or DIN 5009 calls.', 'nato alfa bravo'],
  ['ipa', 'nerd', 'Transcripción IPA', 'IPA transcription', 'Transcribí inglés a alfabeto fonético internacional.', 'Transcribe English to the International Phonetic Alphabet.', 'fonetica phonetic'],
  ['shavian', 'nerd', 'Alfabeto shaviano', 'Shavian', 'Transliterá inglés al alfabeto shaviano.', 'Transliterate English to the Shavian alphabet.', 'shavian'],
  ['roman', 'nerd', 'Números romanos', 'Roman numerals', 'Convertí entre números romanos y arábigos.', 'Convert between Roman and Arabic numerals.', 'romanos roman'],
  ['number-words', 'nerd', 'Números en letras', 'Numbers to words', 'Escribí cualquier número en palabras, en español o inglés.', 'Write any number in words, in Spanish or English.', 'cheque letras words'],
];

const built = import.meta.glob('../tools/*.astro');
const isReady = (slug: string) => `../tools/${slug}.astro` in built;

export const allTools: Tool[] = rows.map(([slug, cat, es, en, des, den, kw = '']) => ({
  slug, cat, name: { es, en }, desc: { es: des, en: den }, kw, ready: isReady(slug),
}));
/** Only tools that are actually built are listed and routed. */
export const tools = allTools.filter((t) => t.ready);
export const toolBySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
