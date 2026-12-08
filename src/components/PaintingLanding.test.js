import { act, fireEvent, render } from '@testing-library/react';
import PaintingLanding from './PaintingLanding';

test.each([
  ['at the opening frame', 0, false],
  ['during a seek', 0.25, true],
])('keeps the figure visible across a tab switch %s', (_, progress, pendingSeek) => {
  jest.useFakeTimers();
  const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  jest.spyOn(HTMLMediaElement.prototype, 'readyState', 'get').mockReturnValue(4);
  jest.spyOn(HTMLMediaElement.prototype, 'duration', 'get').mockReturnValue(8);
  const seeking = jest.spyOn(HTMLMediaElement.prototype, 'seeking', 'get').mockReturnValue(false);
  const originalMatchMedia = window.matchMedia;
  const originalResizeObserver = window.ResizeObserver;
  const originalImage = window.Image;
  let currentSheet;
  window.Image = class {
    constructor() { currentSheet = this; }
    finishLoading() {
      this.complete = true;
      this.naturalWidth = 3072;
      this.onload();
    }
  };
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.ResizeObserver = class { observe() {} disconnect() {} };

  const { container, unmount } = render(<><header className="header" /><PaintingLanding /></>);
  try {
    const track = container.querySelector('.painting-landing');
    const video = track.querySelector('video');
    const bounds = { height: 1000, top: -1000 * progress, bottom: 1000 * (1 - progress) };
    jest.spyOn(track, 'getBoundingClientRect').mockImplementation(() => bounds);
    fireEvent.scroll(window);
    act(() => jest.advanceTimersByTime(32));
    expect(video.currentTime).toBe(8 * progress);

    seeking.mockReturnValue(pendingSeek);
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    const frames = track.querySelector('.painting-frames');
    expect(frames.hidden).toBe(false);
    expect(frames.style.backgroundImage).toContain('/landing/landing.jpg');
    currentSheet.finishLoading();
    const startingSheet = progress === 0 ? 0 : 1;
    expect(frames.style.backgroundImage).toContain(`/landing/frames/${startingSheet}.jpg`);

    bounds.top = -750;
    fireEvent.scroll(window);
    // The preceding image stays painted while the new sheet is in flight.
    expect(frames.style.backgroundImage).toContain(`/landing/frames/${startingSheet}.jpg`);
    currentSheet.finishLoading();
    expect(frames.style.backgroundImage).toContain('/landing/frames/4.jpg');
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(frames.style.backgroundImage).toContain('/landing/frames/4.jpg');
    bounds.top = -250;
    fireEvent.scroll(window);
    currentSheet.finishLoading();
    expect(frames.style.backgroundImage).toContain('/landing/frames/1.jpg');
  } finally {
    unmount();
    window.matchMedia = originalMatchMedia;
    window.ResizeObserver = originalResizeObserver;
    window.Image = originalImage;
    jest.restoreAllMocks();
    jest.useRealTimers();
  }
});
