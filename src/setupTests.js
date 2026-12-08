import '@testing-library/jest-dom';

// jsdom has no layout engine. Use a fixed media environment for component tests.
window.matchMedia = media => Object.assign(new EventTarget(), {
  media,
  matches: media === 'all' || media === 'only all',
  addListener(listener) { this.addEventListener('change', listener); },
  removeListener(listener) { this.removeEventListener('change', listener); },
});

class LayoutObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = LayoutObserver;
window.IntersectionObserver = LayoutObserver;
