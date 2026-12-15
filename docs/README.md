# Expressive Tail documentation

Expressive Tail brings the **Material 3 Expressive** design language to **Tailwind CSS v4**, in a style called *Bloom*: violet and pink, extra-round shapes, physical spring motion, and shapes that morph into each other.

It has three layers. Use as many as you need:

| Layer | What it is | Use it when |
|---|---|---|
| **Tokens** (`expressive.css` → `@theme`) | Material color roles, shape scale, type and springs exposed as Tailwind utilities (`bg-primary-container`, `rounded-xl`, `ease-spring`) | You want the look in your own markup |
| **Components** (`expressive.css` → `@layer components`) | Plain CSS classes: `btn`, `chip`, `sw`, `slider`, `rail`, `dialog`, … | You want ready-made controls with no JS framework |
| **Engine** (`engine.js`) | Small JS module: shape morphing, springs, loading indicator, wavy progress, tooltips, focus trap | You want the motion pieces that CSS can't do |

On top of those layers sit the **templates**: complete admin apps for vanilla JS, React and Next.js.

## Guides

1. [Getting started](./getting-started.md): install, fonts, dark mode, first page
2. [Theming & tokens](./theming.md): color roles, shape, type, motion, how to rebrand
3. [Components](./components.md): every class with copy-paste markup
4. [Engine API](./engine.md): JavaScript reference
5. [Templates](./templates.md): project structure, adding pages, React and Next specifics
6. [Accessibility](./accessibility.md): what's built in and the rules to keep it that way

> **Tip:** run the vanilla template and open **`#/components`**. It's a live version of the components guide, and a **Copy HTML** button on every section copies its markup.
