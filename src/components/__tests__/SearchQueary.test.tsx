import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchQueary from '../../components/SearchQueary';

const renderSearchComponent = (
  value = '',
  onChange = vi.fn(),
  onSearch = vi.fn()
) => {
  render(
    <SearchQueary value={value} onChange={onChange} onSearch={onSearch} />
  );
  return { onChange, onSearch };
};

describe('SearchQueary Component', () => {
  it('should render search input and button', () => {
    const { onChange, onSearch } = renderSearchComponent();

    expect(screen.getByText('Search By Name')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should render correct placeholder text', () => {
    renderSearchComponent();
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'placeholder',
      'Wubba Lubba Dub Dub'
    );
  });

  it('should render input with type text', () => {
    renderSearchComponent();
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');
  });

  it('should update input value when typing', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearchComponent();

    await user.type(screen.getByRole('textbox'), 'Rick');

    expect(onChange).toHaveBeenCalledWith('R');
    expect(onChange).toHaveBeenCalledWith('i');
    expect(onChange).toHaveBeenCalledWith('c');
    expect(onChange).toHaveBeenCalledWith('k');
  });

  it('should display the passed value prop in input', () => {
    renderSearchComponent('Morty');
    expect(screen.getByRole('textbox')).toHaveValue('Morty');
  });

  it('should handle whitespace in input', () => {
    renderSearchComponent('  Rick  ');
    expect(screen.getByRole('textbox')).toHaveValue('  Rick  ');
  });

  it('should call onSearch when search button is clicked', async () => {
    const user = userEvent.setup();
    const { onSearch } = renderSearchComponent('Rick');

    await user.click(screen.getByRole('button', { name: 'Click' }));

    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('should call onSearch when Enter key is pressed', async () => {
    const user = userEvent.setup();
    const { onSearch } = renderSearchComponent('Morty');

    await user.type(screen.getByRole('textbox'), '{Enter}');

    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('should handle empty input gracefully', async () => {
    const user = userEvent.setup();
    const { onSearch } = renderSearchComponent();

    await user.click(screen.getByRole('button'));

    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('should handle multiple searches', async () => {
    const user = userEvent.setup();
    const { onSearch } = renderSearchComponent('Rick');

    const button = screen.getByRole('button');
    await user.click(button);
    await user.click(button);
    await user.click(button);

    expect(onSearch).toHaveBeenCalledTimes(3);
  });
});
