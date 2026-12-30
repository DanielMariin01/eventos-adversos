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
        <div className="col-span-1 md:col-span-2 -mx-8 -mt-8 bg-primary-500 rounded-t-card px-8 py-2 flex items-center justify-between gap-4">
            <h3 className="text-white font-bold text-sm uppercase leading-tight">{titulo}</h3>
            <Icono className="flex-shrink-0 w-14 h-14 text-white fill-white" strokeWidth={1} />
        </div>
    );
}
