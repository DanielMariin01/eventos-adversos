/**
 * CabeceraPaso
 * Cabecera de cada paso del formulario de reporte. Va a ras del borde superior
 * y lateral de la tarjeta (compensa el p-8 del contenedor en Create.jsx).
 *
 * Props:
 * - titulo: texto de la cabecera
 * - Icono: componente de lucide-react acorde a la acción del paso
 */
export default function CabeceraPaso({ titulo, Icono }) {
    return (
        <div className="col-span-1 md:col-span-2 -mx-8 -mt-8">
            <div className="bg-primary-500 rounded-t-card pl-8 pr-4 flex items-stretch justify-between gap-4 overflow-hidden">
                <h3 className="self-center py-4 text-white font-bold text-sm uppercase leading-tight">{titulo}</h3>
                <Icono className="flex-shrink-0 w-16 h-16 -my-1 text-white fill-none" strokeWidth={1.75} />
            </div>
            {/* ── Leyenda de campos obligatorios ── */}
            <p className="px-8 pt-3 text-xs text-gray-500 text-right">
                Los campos marcados con <span className="text-red-500 font-bold">*</span> son obligatorios
            </p>
        </div>
    );
}
