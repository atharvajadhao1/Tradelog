import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmDialog({
  open,
  title = 'Confirm action',
  description = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  loading = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <p className="text-sm text-ink-secondary">{description}</p>
      <div className="mt-6 flex justify-end gap-2.5">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Processing...' : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
