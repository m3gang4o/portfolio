import { act, fireEvent, render } from '@testing-library/react';
import PaintingLanding from './PaintingLanding';

test('an interrupted seek resumes at the current scroll position after a tab switch', () => {
  jest.useFakeTimers();
  const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  jest.spyOn(HTMLMediaElement.prototype, 'readyState', 'get').mockReturnValue(4);
  jest.spyOn(HTMLMediaElement.prototype, 'duration', 'get').mockReturnValue(8);
  const seeking = jest.spyOn(HTMLMediaElement.prototype, 'seeking', 'get').mockReturnValue(false);
  const load = jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {
    seeking.mockReturnValue(false);
  });
  const originalMatchMedia = window.matchMedia;
  const originalResizeObserver = window.ResizeObserver;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.ResizeObserver = class { observe() {} disconnect() {} };

  const { container, unmount } = render(<><header className="header" /><PaintingLanding /></>);
  try {
    const track = container.querySelector('.painting-landing');
    const video = track.querySelector('video');
    const bounds = { height: 1000, top: -250, bottom: 750 };
    jest.spyOn(track, 'getBoundingClientRect').mockImplementation(() => bounds);
    fireEvent.scroll(window);
    act(() => jest.advanceTimersByTime(32));
    expect(video.currentTime).toBe(2);

    seeking.mockReturnValue(true);
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    act(() => jest.advanceTimersByTime(12000));
    expect(track.querySelector('video')).toBe(video);

    bounds.top = -500;
    bounds.bottom = 500;
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(load).toHaveBeenCalledTimes(1);
    expect(video.currentTime).toBe(4);

    // Safari can deliver the first decoded frame several seconds after returning.
    seeking.mockReturnValue(true);
    act(() => jest.advanceTimersByTime(3500));
    expect(track.querySelector('video')).toBe(video);
    bounds.top = -750;
    fireEvent.scroll(window);
    act(() => jest.advanceTimersByTime(32));
    seeking.mockReturnValue(false);
    fireEvent.seeked(video);
    act(() => jest.advanceTimersByTime(32));
    expect(video.currentTime).toBe(6);
  } finally {
    unmount();
    window.matchMedia = originalMatchMedia;
    window.ResizeObserver = originalResizeObserver;
    jest.restoreAllMocks();
    jest.useRealTimers();
  }
});
