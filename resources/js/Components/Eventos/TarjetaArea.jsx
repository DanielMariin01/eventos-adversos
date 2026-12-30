/**
 * TarjetaArea
 * Tarjeta seleccionable para elegir el área responsable del evento.
 *
 * Props:
 * - area: { id_area, nombre, responsable }
 * - seleccionada: boolean
 * - onClick: función al seleccionar
 */

import { useSyncExternalStore } from 'react';
import {
    Stethoscope,
    Users,
    AlertTriangle,
    Pill,
    Building2,
    Phone,
    Receipt,
    Monitor,
    ShoppingCart,
    Microscope,
    FlaskConical,
    Heart,
} from 'lucide-react';

const ICONOS_AREA = {
    'Imágenes diagnósticas': Stethoscope,
    'Consulta externa': Users,
    'Urgencias': AlertTriangle,
    'Cirugía': Heart,
    'Hospitalización': Building2,
    'Oncología': Microscope,
    'Laboratorio': FlaskConical,
    'Patología': Microscope,
    'Gestión pretrasfusional': Heart,
    'Call center': Phone,
    'Facturación': Receipt,
    'Sistemas': Monitor,
    'Compras': ShoppingCart,
    'Servicio Farmacéutico': Pill,
    'Infraestructura': Building2,
};

const IMAGEN_FONDO = '/imagenes/fondo2.png';

// Tiempo máximo mostrando el skeleton aunque la imagen no haya terminado de cargar
const TOPE_SKELETON_MS = 1500;

// ── Carga compartida de la imagen ──
// Todas las tarjetas que usan la misma imagen comparten un solo estado,
// así aparecen a la vez en lugar de una por una.
const cargas = new Map();

function obtenerCarga(src) {
    let c = cargas.get(src);
    if (c) return c;

    c = { estado: { cargada: false, agotado: false }, suscriptores: new Set() };
    const actualizar = (cambio) => {
        c.estado = { ...c.estado, ...cambio };
        c.suscriptores.forEach((cb) => cb());
    };
    const img = new Image();
    img.onload = img.onerror = () => actualizar({ cargada: true });
    img.src = src;
    setTimeout(() => actualizar({ agotado: true }), TOPE_SKELETON_MS);

    cargas.set(src, c);
    return c;
}

function useCargaImagen(src) {
    const c = obtenerCarga(src);
    return useSyncExternalStore(
        (cb) => { c.suscriptores.add(cb); return () => c.suscriptores.delete(cb); },
        () => c.estado,
    );
}

// ── Bloque con efecto shimmer ──
function Shimmer({ className = '' }) {
    return (
        <div className={`${className.includes('absolute') ? '' : 'relative'} overflow-hidden bg-primary-100 ${className}`}>
            <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
        </div>
    );
}

export default function TarjetaArea({ area, seleccionada, onClick }) {
    const Icono = ICONOS_AREA[area.nombre] ?? Building2;
    const { cargada: imagenCargada, agotado } = useCargaImagen(IMAGEN_FONDO);
    // El contenido se muestra al cargar la imagen o al cumplirse el tope; el shimmer de la imagen sigue hasta que cargue
    const listo = imagenCargada || agotado;

    return (
        <button
            type="button"
            onClick={onClick}
            aria-busy={!listo}
            className="relative w-full border-2 border-primary-500 flex flex-col items-center rounded-[20px] bg-white overflow-hidden shadow-md transition duration-200 hover:shadow-xl focus:outline-none"
            style={{ height: '280px' }}
        >
            {/* Imagen de fondo superior */}
            <div className="relative w-full h-28 flex-shrink-0 overflow-hidden rounded-t-[20px] bg-primary-100">
                <img
                    src={IMAGEN_FONDO}
                    alt="fondo"
                    className={`w-full h-full object-cover transition-opacity duration-300 ${imagenCargada ? 'opacity-100' : 'opacity-0'}`}
                />
                {!imagenCargada && <Shimmer className="absolute inset-0" />}
            </div>

            {/* Avatar — centrado sobre la línea imagen/contenido */}
            <div className="absolute top-[76px] w-[80px] h-[80px] bg-white rounded-full flex justify-center items-center shadow-md border-4 border-white">
                {listo ? (
                    <div className="w-16 h-16 rounded-full flex items-center justify-center bg-primary-500">
                        <Icono className="w-8 h-8 text-white" />
                    </div>
                ) : (
                    <Shimmer className="w-16 h-16 rounded-full" />
                )}
            </div>

            {/* Contenido inferior */}
            {listo ? (
                <div className="flex flex-col items-center px-4 pb-3 pt-1">
                    <h3 className="mt-10 font-semibold text-sm text-gray-900 text-center leading-tight">
                        {area.nombre}
                    </h3>
                    <p className="mt-1 text-xs text-[#78858F] text-center leading-snug">
                        {area.jefe?.name ?? area.responsable ?? 'Sin responsable asignado'}
                    </p>

                    <div className="mt-3">
                        <span className={`
                            px-3 py-1 text-xs font-bold uppercase border-2 rounded transition duration-200
                            ${seleccionada
                                ? 'bg-primary-700 border-primary-700 text-white'
                                : 'bg-primary-500 border-primary-500 text-white hover:bg-primary-600'}
                        `}>
                            {seleccionada ? '✓ Seleccionada' : 'Seleccionar'}
                        </span>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center px-4 pb-3 pt-1 w-full">
                    <Shimmer className="mt-10 h-4 w-3/4 rounded" />
                    <Shimmer className="mt-2 h-3 w-1/2 rounded" />
                    <Shimmer className="mt-4 h-7 w-28 rounded" />
                </div>
            )}
        </button>
    );
}
