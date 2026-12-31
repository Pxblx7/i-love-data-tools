# i-love-data-tools

**Cuatro herramientas de datos que corren en tu navegador, para que tus datos se queden contigo.**

[Abrir la app](https://ilovedatatools.pxblx.com) · [Portafolio](https://www.pxblx.com) · [Read in English](README.md)

![El Privacy Scrubber oculta un correo, un teléfono, una tarjeta y una dirección IP en datos de ejemplo](docs/images/privacy-scrubber.png)

## El problema

Las herramientas en línea de JSON y CSV son prácticas, pero muchas veces no sabes qué pasa con el texto que pegas. Eso importa cuando trae correos, teléfonos o tarjetas de clientes.

Estas herramientas trabajan dentro del navegador. La app no tiene API, analítica, anuncios ni cuentas, y su política de seguridad bloquea conexiones a otros sitios. La interfaz está en inglés.

## Las herramientas

| Herramienta | Qué hace |
|---|---|
| **JSON Editor** | Marca errores mientras escribes, da formato o compacta, y muestra una vista de árbol |
| **CSV a JSON, y de regreso** | Detecta el separador y muestra las primeras 100 filas |
| **JSON Flattener** | Convierte JSON anidado en columnas planas para Excel, y de regreso |
| **Privacy Scrubber** | Oculta correos, tarjetas, teléfonos de EE. UU. y México, y direcciones IPv4, o solo los resalta |

## Decisiones que vale la pena leer

**Mejor ocultar de más que de menos.** Un número de 10 dígitos puede ser un pedido o un teléfono, así que se oculta. Las tarjetas piden más cuidado, así que deben pasar la prueba de Luhn, la fórmula que siguen los números de tarjeta reales.

**Los textos largos se leen completos.** Una versión anterior se detenía después de 500,000 caracteres sin avisar, y una tarjeta junto a su fecha de vencimiento podía quedar visible. Ahora los patrones hacen un trabajo limitado por carácter, así que la herramienta puede leer todo sin congelar la página. Hay pruebas para los dos casos. Ver [`lib/pii.ts`](lib/pii.ts).

**Versiones exactas en cada paquete.** Instalar el proyecto el próximo año da el mismo código que hoy.

## Pruebas

```bash
pnpm test:unit   # 72 pruebas unitarias (Vitest)
pnpm test:e2e    # 28 pruebas en navegador (Playwright)
```

También hay una [guía de pruebas manuales](docs/manual-tests.md) (en inglés) con datos de ejemplo.

## Cómo está hecha

Next.js 16, React 19 y TypeScript en modo estricto. La interfaz usa Tailwind CSS 4 y shadcn/ui, el editor es CodeMirror 6 y PapaParse lee los CSV. Corre en Vercel.

Construyo con herramientas de IA para programar, y reviso el resultado con pruebas.

## Cómo correrla

```bash
git clone https://github.com/Pxblx7/i-love-data-tools.git
cd i-love-data-tools
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Límites

- La herramienta busca patrones. No encuentra nombres ni direcciones de calle, así que lee el resultado antes de compartirlo.
- Si las claves de tu JSON contienen el separador (por ejemplo `user_id` con `_`), aplanar y regresar las cambia. Elige otro separador.

## Sobre mí

Soy Pablo Arroyo, Forward Deployed / Solutions Engineer. Trabajo en remoto desde México.

[Portafolio](https://www.pxblx.com) · [Invítame un café](https://ko-fi.com/pabloarroyo) · [Licencia MIT](LICENSE)
