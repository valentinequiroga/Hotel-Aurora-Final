// Encabezado de las páginas del panel: título, subtítulo opcional y, a la derecha,
// lo que se pase como children (por ejemplo, un botón "+ Nuevo").
export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6">
      <span className="accent-rule" aria-hidden="true" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl pb-3">{title}</h1>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
