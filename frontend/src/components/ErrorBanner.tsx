export function ErrorBanner({ message }: { message: string }) {
  return <div className="alert error">{message}</div>;
}

