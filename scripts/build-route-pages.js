const fs = require('node:fs');
const path = require('node:path');
const experiences = require('../src/data/experiences.json');

// GitHub Pages serves direct visits and refreshes from a directory's index.html.
const build = path.resolve(process.env.BUILD_PATH || 'build');
const routes = ['about', 'feed', ...experiences.map(({ slug }) => `experience/${slug}`)];
for (const route of routes) {
  const directory = path.join(build, route);
  fs.mkdirSync(directory, { recursive: true });
  fs.copyFileSync(path.join(build, 'index.html'), path.join(directory, 'index.html'));
}
