export function ErrorMessage({ children }: { children: string }) {
  return (
    <p
      role="alert"
      className="border-l-4 border-alert pl-3 text-alert in-[.on-navy]:border-alert-on-navy in-[.on-navy]:text-alert-on-navy"
    >
      {children}
    </p>
  );
}
