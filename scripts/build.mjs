// Generates every static SVG in assets/, in a dark and a light version.
// The activity cards are separate: see activity.mjs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { themes } from './tokens.mjs';
import { hero, button, buttons } from './hero.mjs';
import { about, footer, title, titles } from './sections.mjs';
import { diagram, highlights, projectHeader, projects } from './projects.mjs';
import { groups, toolGroup } from './tools.mjs';

const out = fileURLToPath(new URL('../assets/', import.meta.url));
mkdirSync(out, { recursive: true });

const written = new Set();
let total = 0;

function write(name, content) {
  writeFileSync(out + name, content);
  written.add(name);
  total += Buffer.byteLength(content);
  console.log(`assets/${name}  ${(Buffer.byteLength(content) / 1024).toFixed(1)} KB`);
}

for (const theme of Object.values(themes)) {
  const save = (name, content) => write(`${name}-${theme.name}.svg`, content);

  save('hero', hero(theme));
  for (const spec of buttons) save(`button-${spec.slug}`, button(theme, spec));
  for (const spec of titles) save(`title-${spec.slug}`, title(theme, spec));
  save('about-facts', about(theme));
  projects.forEach((project, i) => {
    save(`project-${project.slug}`, projectHeader(theme, project, i));
    save(`highlights-${project.slug}`, highlights(theme, project));
  });
  save('diagram-atlascorban', diagram(theme));
  for (const group of groups) save(`tools-${group.slug}`, toolGroup(theme, group));
  save('footer', footer(theme));
}

// Drop SVGs that a previous build left behind.
for (const name of readdirSync(out)) {
  if (/-(dark|light)\.svg$/.test(name) && !written.has(name)) rmSync(out + name);
}

console.log(`${written.size} files, ${(total / 1024).toFixed(0)} KB`);
