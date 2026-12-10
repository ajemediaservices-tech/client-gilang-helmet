import { SubmitButton } from './SubmitButton'

export function DeleteForm({ action, name = 'id', value, label = 'Hapus', what }: { action: (fd: FormData) => Promise<void>; name?: string; value: string; label?: string; what: string }) {
  return (
    <form action={action}>
      <input type="hidden" name={name} value={value} />
      <SubmitButton className="btn sm g" pending="Menghapus..." confirmText={`Hapus ${what}? Tindakan ini tidak bisa dibatalkan.`} aria-label={`${label} ${what}`}>{label}</SubmitButton>
    </form>
  )
}
