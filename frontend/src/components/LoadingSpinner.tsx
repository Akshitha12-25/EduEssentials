export function LoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="row" style={{ justifyContent: "center", padding: "18px 0" }}>
      <div className="spinner" aria-hidden="true" />
      {label ? <span className="muted">{label}</span> : null}
    </div>
  );
}

