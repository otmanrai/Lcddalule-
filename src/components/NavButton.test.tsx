import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NavButton } from './NavButton';

describe('NavButton', () => {
  it('renders its label and fires clicks', () => {
    const onClick = vi.fn();
    render(<NavButton icon={<span>i</span>} active={false} label="Home" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('marks the active button with aria-current=page', () => {
    render(<NavButton icon={<span>i</span>} active label="Search" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-current', 'page');
  });
});
