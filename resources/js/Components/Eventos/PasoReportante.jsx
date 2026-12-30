/**
 * PasoReportante
 * Paso 1 del formulario — datos del reportante.
 * Autocompleta los datos si la cédula ya existe en la BD.
 */

import { useState } from 'react';
import { User } from 'lucide-react';

const CARGOS = [
    'Médico',
    'Enfermero/a',
    'Auxiliar de enfermería',
    'Bacteriólogo/a',
    'Fisioterapeuta',
    'Fonoaudiólogo/a',
    'Nutricionista',
    'Odontólogo/a',
    'Optómetra',
    'Psicólogo/a',
    'Químico farmacéutico',
    'Radiólogo/a',
    'Regente de farmacia',
    'Técnico en radiología',
    'Terapeuta ocupacional',
    'Trabajador/a social',
    'Administrativo',
    'Otro',
];

const EMPRESAS = [
    'Clínica Central del Eje',
    'Otra',
];

function Campo({ label, error, children }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                {label}
            </label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}

export default function PasoReportante({ data, setData, errors }) {
    const [buscando, setBuscando] = useState(false);
    const [autocompletado, setAutocompletado] = useState(false);
    const [cargoEsOtro, setCargoEsOtro] = useState(data.rep_cargo !== '' && !CARGOS.includes(data.rep_cargo));

    const buscarReportante = async (cedula) => {
        if (!cedula || cedula.length < 5) return;

        setBuscando(true);
        setAutocompletado(false);

        try {
            const response = await fetch(route('eventos.reportante', cedula), {
                headers: { 'Accept': 'application/json' },
            });

            const json = await response.json();

            if (json) {
                const cargo = json.cargo ?? '';
                setData('rep_nombres', (json.nombres ?? '').toUpperCase());
                setData('rep_apellidos', (json.apellidos ?? '').toUpperCase());
                setData('rep_cargo', cargo);
                setData('rep_empresa', json.empresa ?? '');
                setCargoEsOtro(cargo !== '' && !CARGOS.includes(cargo));
                setAutocompletado(true);
            }
        } catch {
            // Si falla la búsqueda no hace nada, el usuario llena manualmente
        } finally {
            setBuscando(false);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Cabecera a ras del borde superior y lateral de la tarjeta (compensa el p-8 del contenedor) */}
            <div className="col-span-1 md:col-span-2 -mx-8 -mt-8 bg-primary-500 rounded-t-card px-8 py-4 flex items-center justify-between gap-4">
                <h3 className="text-white font-bold text-base uppercase leading-tight">Datos de identificación del reportante</h3>
                <User className="flex-shrink-0 w-12 h-12 text-white fill-white" strokeWidth={1} />
            </div>
            <Campo label="Cédula *" error={errors.rep_cedula}>
                <div className="relative">
                    <input
                        type="number"
                        value={data.rep_cedula}
                        onChange={e => {
                            setData('rep_cedula', e.target.value);
                            setAutocompletado(false);
                        }}
                        onBlur={e => buscarReportante(e.target.value)}
                        placeholder="Ingrese la cédula"
                        className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                    {buscando && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    )}
                </div>
                {autocompletado && (
                    <p className="text-primary-600 text-xs mt-1 flex items-center gap-1">
                        <span>✓</span> Datos autocompletados
                    </p>
                )}
            </Campo>

            <Campo label="Nombres *" error={errors.rep_nombres}>
                <input
                    type="text"
                    value={data.rep_nombres}
                    onChange={e => setData('rep_nombres', e.target.value.toUpperCase())}
                    placeholder="Ingrese los nombres"
                    className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm uppercase focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
            </Campo>

            <Campo label="Apellidos *" error={errors.rep_apellidos}>
                <input
                    type="text"
                    value={data.rep_apellidos}
                    onChange={e => setData('rep_apellidos', e.target.value.toUpperCase())}
                    placeholder="Ingrese los apellidos"
                    className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm uppercase focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
            </Campo>

            <Campo label="Cargo" error={errors.rep_cargo}>
                <select
                    value={cargoEsOtro ? 'Otro' : data.rep_cargo}
                    onChange={e => {
                        const valor = e.target.value;
                        if (valor === 'Otro') {
                            setCargoEsOtro(true);
                            setData('rep_cargo', '');
                        } else {
                            setCargoEsOtro(false);
                            setData('rep_cargo', valor);
                        }
                    }}
                    className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                >
                    <option value="">Seleccione el cargo...</option>
                    {CARGOS.map(cargo => (
                        <option key={cargo} value={cargo}>{cargo}</option>
                    ))}
                </select>
            </Campo>

            {cargoEsOtro && (
                <Campo label="¿Cuál cargo?" error={errors.rep_cargo}>
                    <input
                        type="text"
                        value={data.rep_cargo}
                        onChange={e => setData('rep_cargo', e.target.value.toUpperCase())}
                        placeholder="Escriba el cargo"
                        autoFocus
                        className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm uppercase focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                </Campo>
            )}



        </div>
    );
}