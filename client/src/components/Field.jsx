/** A labelled input (or textarea) that announces its own error message. */
export default function Field({ label, name, error, hint, as: Tag = 'input', ...props }) {
  const described = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && <span className="hint" id={`${name}-hint`}>{hint}</span>}
      <Tag id={name} name={name} aria-invalid={error ? true : undefined} aria-describedby={described || undefined} {...props} />
      {error && <span className="error" id={`${name}-error`}>{error}</span>}
    </div>
  );
}
