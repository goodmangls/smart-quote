import { render, screen } from '@testing-library/react';
import { UserTableRow } from '../UserTableRow';
import type { ComponentProps } from 'react';

type Props = ComponentProps<typeof UserTableRow>;

const labels: Props['labels'] = {
  save: 'Save',
  cancel: 'Cancel',
  edit: 'Edit',
  company: 'Company',
  name: 'Name',
  nationality: 'Nationality',
  role: 'Role',
};

// WCAG 1.3.1 / 4.1.2: the inline editor's fields had no names, so a screen
// reader announced four anonymous "edit text" / "combo box" controls.
describe('UserTableRow inline editor', () => {
  it('names each edit control after its column', () => {
    const user = { id: 7, email: 'kim@example.com', name: 'Kim', company: 'Acme', nationality: 'KR', role: 'user' };
    const props = {
      user: { ...user, networks: [] },
      isEditing: true,
      isSelf: false,
      editForm: user,
      saving: false,
      deleteConfirmId: null,
      labels,
      onToggleNetwork: vi.fn(),
      onFormChange: vi.fn(),
      onEdit: vi.fn(),
      onSave: vi.fn(),
      onCancel: vi.fn(),
      onDelete: vi.fn(),
    } as unknown as Props;

    render(
      <table>
        <tbody>
          <UserTableRow {...props} />
        </tbody>
      </table>,
    );

    expect(screen.getByRole('textbox', { name: 'Company' })).toHaveValue('Acme');
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Kim');
    expect(screen.getByRole('combobox', { name: 'Nationality' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Role' })).toBeInTheDocument();
  });
});
