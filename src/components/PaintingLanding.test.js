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
      this.naturalWidth = 3840;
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
    const startingSheet = progress === 0 ? 0 : 5;
    expect(frames.style.backgroundImage).toContain(`/landing/frames/${startingSheet}.webp`);
    expect(frames.style.backgroundSize).toBe('300% 300%');

    // A single source-frame step must advance the picture after a tab switch.
    const startingTile = frames.style.backgroundPosition;
    const nextFrame = Math.floor(progress * 193) + 1;
    bounds.top = -1000 * (nextFrame + 0.5) / 193;
    fireEvent.scroll(window);
    expect(frames.style.backgroundPosition).not.toBe(startingTile);

    bounds.top = -750;
    fireEvent.scroll(window);
    // The preceding image stays painted while the new sheet is in flight.
    expect(frames.style.backgroundImage).toContain(`/landing/frames/${startingSheet}.webp`);
    currentSheet.finishLoading();
    expect(frames.style.backgroundImage).toContain('/landing/frames/16.webp');
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(frames.style.backgroundImage).toContain('/landing/frames/16.webp');
    bounds.top = -1000;
    fireEvent.scroll(window);
    currentSheet.finishLoading();
    expect(frames.style.backgroundImage).toContain('/landing/frames/21.webp');
    expect(frames.style.backgroundPosition).toBe('0% 50%');
    bounds.top = -250;
    fireEvent.scroll(window);
    currentSheet.finishLoading();
    expect(frames.style.backgroundImage).toContain('/landing/frames/5.webp');
  } finally {
    unmount();
    window.matchMedia = originalMatchMedia;
    window.ResizeObserver = originalResizeObserver;
    window.Image = originalImage;
    jest.restoreAllMocks();
    jest.useRealTimers();
  }
});
