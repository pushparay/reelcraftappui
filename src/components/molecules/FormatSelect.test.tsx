import { fireEvent, render, screen } from '@testing-library/react';

import { FormatSelect, type PickerInput } from '@/components/molecules/FormatSelect';
import { PLATFORMS } from '@/test/fixtures';

const renderSelect = (input: PickerInput, onChange = vi.fn()) => {
  render(
    <FormatSelect
      platforms={PLATFORMS}
      input={input}
      value={{ platform: null, formatKey: null }}
      onChange={onChange}
    />,
  );
  return onChange;
};

const option = (name: RegExp) => screen.getByRole('option', { name }) as HTMLOptionElement;

describe('FormatSelect', () => {
  it('groups formats by platform with ratio labels', () => {
    renderSelect(null);
    expect(screen.getAllByRole('group').map((g) => g.getAttribute('label'))).toEqual([
      'Instagram',
      'TikTok',
      'YouTube',
    ]);
    expect(option(/Instagram Feed post \(portrait\) · 4:5/)).toBeInTheDocument();
  });

  it('allows every format before any content is added', () => {
    renderSelect(null);
    expect(option(/TikTok Video/).disabled).toBe(false);
  });

  it('disables formats that do not fit the input and says why', () => {
    renderSelect({ kind: 'image' });
    expect(option(/TikTok Video/).disabled).toBe(true);
    expect(option(/TikTok Video/).textContent).toMatch(/needs a video/);
    expect(option(/YouTube Shorts/).disabled).toBe(true);
    expect(option(/TikTok Photo post/).disabled).toBe(false);
  });

  it('reports the picked platform and format', () => {
    const onChange = renderSelect({ kind: 'video' });
    fireEvent.change(screen.getByLabelText('Format'), { target: { value: 'youtube:shorts' } });
    expect(onChange).toHaveBeenCalledWith({ platform: 'youtube', formatKey: 'shorts' });
  });
});
