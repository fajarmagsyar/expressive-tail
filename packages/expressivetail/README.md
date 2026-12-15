# Expressive Tail

A design system for **Tailwind CSS v4** inspired by Material 3 Expressive, in the *Bloom* style: violet and pink, extra-round shapes, physical spring motion, and shapes that morph into each other.

```sh
npm i expressivetail
```

```css
/* app.css */
@import "tailwindcss";
@import "expressivetail";
```

```html
<button class="btn btn-md v-filled sl spring"><span class="ms" aria-hidden="true">add</span>Create</button>
```

```js
import { morph, wavyCircular, installTooltips } from 'expressivetail';
const blob = morph(document.querySelector('#blob'), { shape: 'cookie9' });
blob.to('flower8');
```

Load the fonts (Roboto Flex + Material Symbols Rounded) as described in the getting-started guide.

**Start a full admin app (vanilla, React or Next.js):**

```sh
npm create expressivetail@latest
```

Contents: `expressive.css` (tokens + components), `engine.js` (shapes, springs, loading indicator, wavy progress, tooltips, focus trap; ~6 kB gzipped, no dependencies), `engine.d.ts`.

Not affiliated with or endorsed by Google. "Material Design" is a trademark of Google LLC.

MIT License
