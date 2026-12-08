import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the portfolio home link and landing artwork', () => {
  render(<App firstVisit={false} />);
  expect(screen.getByRole('link', { name: /megan gao/i })).toHaveAttribute('href', '/');
  expect(screen.getByRole('region', { name: /painted figure/i })).toBeInTheDocument();
});
