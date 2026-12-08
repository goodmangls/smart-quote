import React, { useRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useDialogFocus } from '../useDialogFocus';

const Harness: React.FC = () => {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogFocus(open, panelRef);
  return (
    <>
      <button onClick={() => setOpen(true)}>open</button>
      {open && (
        <div ref={panelRef} role='dialog'>
          <button>first</button>
          <input aria-label='middle' />
          <button disabled>skipped</button>
          <button onClick={() => setOpen(false)}>last</button>
        </div>
      )}
    </>
  );
};

describe('useDialogFocus', () => {
  it('moves focus into the dialog when it opens', () => {
    render(<Harness />);
    const trigger = screen.getByText('open');
    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByText('first'));
  });

  it('wraps Tab from the last control to the first', () => {
    render(<Harness />);
    fireEvent.click(screen.getByText('open'));
    const last = screen.getByText('last');
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(screen.getByText('first'));
  });

  it('wraps Shift+Tab from the first control to the last, skipping disabled ones', () => {
    render(<Harness />);
    fireEvent.click(screen.getByText('open'));
    screen.getByText('first').focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText('last'));
  });

  it('returns focus to the trigger when the dialog closes', () => {
    render(<Harness />);
    const trigger = screen.getByText('open');
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('last'));
    expect(document.activeElement).toBe(trigger);
  });
});
