import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('renders the portfolio home link and landing artwork', () => {
  render(<App firstVisit={false} />);
  expect(screen.getByRole('link', { name: /megan gao/i })).toHaveAttribute('href', '/');
  expect(screen.getByRole('region', { name: /painted figure/i })).toBeInTheDocument();
});

test('opening WHOAMI from the feed menu scrolls the About page to the top', () => {
  const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  window.history.replaceState(null, '', '/feed');
  sessionStorage.setItem('hasSeenFeedPage', 'true');
  try {
    render(<App firstVisit={false} />);
    fireEvent.click(screen.getByRole('button', { name: '≡' }));
    fireEvent.click(screen.getByRole('link', { name: /WHOAMI/i }));

    expect(screen.getByRole('heading', { name: /about/i, level: 1 })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  } finally {
    scrollTo.mockRestore();
    sessionStorage.removeItem('hasSeenFeedPage');
    window.history.replaceState(null, '', '/');
  }
});
