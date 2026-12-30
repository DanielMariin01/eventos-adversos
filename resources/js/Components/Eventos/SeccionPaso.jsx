/**
 * SeccionPaso
 * Agrupa los campos de un paso del formulario en una sección con título
 * y una línea separadora (la primera sección no lleva línea).
 *
 * Props:
 * - titulo: título de la sección (opcional)
 * - columnas: true = rejilla de 2 columnas; false = campos apilados
 */
export default function SeccionPaso({ titulo, columnas = true, children }) {
    return (
        <section className="border-t border-primary-200 pt-6 first-of-type:border-t-0 first-of-type:pt-0">
            {titulo && (
                <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-primary-600">{titulo}</h4>
            )}
            <div className={columnas ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'space-y-4'}>
                {children}
            </div>
        </section>
    );
}
