/**
 * PasoPaciente
 * Paso 2 del formulario — datos del paciente.
 * Autocompleta los datos si la cédula ya existe en la BD.
 */

import { COLORS } from '@/theme';
import { useState } from 'react';
import Select from 'react-select';
import { BedDouble } from 'lucide-react';
import CabeceraPaso from '@/Components/Eventos/CabeceraPaso';
import SeccionPaso from '@/Components/Eventos/SeccionPaso';
import EtiquetaCampo from '@/Components/Eventos/EtiquetaCampo';

const ENTIDADES = [

    'Sanitas',
    'SOS',
    'Asmet',
    'Fomag',
    'Sanitas',
    'Comfachoco',
    'Coosalud',
    'SOAT',
    'Axa Colpatria',
    'Sura EPS',
    'Sura MP',
    'Sanitas',
    'Compensar',
    'Famisanar',
    'Coomeva',
    'Nueva EPS',
    'Salud Total',
    'Particular',
    'Otra',
];

const UNIDADES_EDAD = [
    'Años',
    'Meses',
    'Días',
];

function Campo({ label, error, children }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                <EtiquetaCampo texto={label} />
            </label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}

const ENTIDADES_OPTIONS = ENTIDADES.map(e => ({ value: e, label: e }));

export default function PasoPaciente({ data, setData, errors }) {
    const [buscando, setBuscando] = useState(false);
    const [autocompletado, setAutocompletado] = useState(false);

    const buscarPaciente = async (cedula) => {
        if (!cedula || cedula.length < 3) return;

        setBuscando(true);
        setAutocompletado(false);

        try {
            const response = await fetch(route('eventos.paciente', cedula), {
                headers: { 'Accept': 'application/json' },
            });

            console.log('status:', response.status);
            const json = await response.json();
            console.log('respuesta:', json);

            if (json) {
                setData('pac_nombres', (json.nombres ?? '').toUpperCase());
                setData('pac_apellidos', (json.apellidos ?? '').toUpperCase());
                setData('pac_sexo', json.sexo ?? '');
                setData('pac_telefono', json.telefono ?? '');
                setData('pac_edad', json.edad ?? '');
                setData('pac_edad_unidad', json.edad_unidad ?? 'Años');
                setData('pac_entidad', json.entidad ?? '');
                setAutocompletado(true);
            }
        } catch (error) {
            console.log('error:', error);
        } finally {
            setBuscando(false);
        }
    };

    return (
        <div className="space-y-6">
            <CabeceraPaso titulo="Datos de identificación del paciente" Icono={BedDouble} />

            <SeccionPaso titulo="Identificación">
                <Campo label="Cédula" error={errors.pac_cedula}>
                    <div className="relative">
                        <input
                            type="number"
                            value={data.pac_cedula}
                            onChange={e => {
                                setData('pac_cedula', e.target.value);
                                setAutocompletado(false);
                            }}
                            onBlur={e => buscarPaciente(e.target.value)}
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

                <Campo label="Nombres *" error={errors.pac_nombres}>
                    <input
                        type="text"
                        value={data.pac_nombres}
                        onChange={e => setData('pac_nombres', e.target.value.toUpperCase())}
                        placeholder="Ingrese los nombres"
                        className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm uppercase focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                </Campo>

                <Campo label="Apellidos *" error={errors.pac_apellidos}>
                    <input
                        type="text"
                        value={data.pac_apellidos}
                        onChange={e => setData('pac_apellidos', e.target.value.toUpperCase())}
                        placeholder="Ingrese los apellidos"
                        className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm uppercase focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                </Campo>
            </SeccionPaso>

            <SeccionPaso titulo="Datos personales">
                <Campo label="Sexo" error={errors.pac_sexo}>
                    <select
                        value={data.pac_sexo}
                        onChange={e => setData('pac_sexo', e.target.value)}
                        className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    >
                        <option value="">Seleccione el sexo...</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                    </select>
                </Campo>

                <Campo label="Teléfono" error={errors.pac_telefono}>
                    <input
                        type="tel"
                        value={data.pac_telefono}
                        onChange={e => setData('pac_telefono', e.target.value)}
                        placeholder="Ingrese el número de teléfono"
                        className="w-full rounded-lg border-2 border-primary-300 px-4 py-3 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                </Campo>

                <Campo label="Edad *"error={errors.pac_edad}>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            value={data.pac_edad}
                            onChange={e => setData('pac_edad', e.target.value)}
                            placeholder="Ingrese la edad"
                            min="0"
                            max="120"
                            className="flex-1 rounded-lg border-2 border-primary-300 px-4 py-3 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                        />
                        <select
                            value={data.pac_edad_unidad}
                            onChange={e => setData('pac_edad_unidad', e.target.value)}
                            className="w-28 rounded-lg border-2 border-primary-300 px-3 py-3 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                        >
                            {UNIDADES_EDAD.map(u => (
                                <option key={u} value={u}>{u}</option>
                            ))}
                        </select>
                    </div>
                </Campo>
            </SeccionPaso>
            <SeccionPaso titulo="Afiliación">
                <Campo label="Entidad" error={errors.pac_entidad}>
                    <Select
                        options={ENTIDADES_OPTIONS}
                        value={ENTIDADES_OPTIONS.find(e => e.value === data.pac_entidad) ?? null}
                        onChange={option => setData('pac_entidad', option?.value ?? '')}
                        placeholder="Buscar o escribir entidad..."
                        isClearable
                        noOptionsMessage={() => 'No se encontraron opciones'}
                        styles={{
                            control: (base, state) => ({
                                ...base,
                                borderRadius: '0.5rem',
                                borderColor: state.isFocused ? COLORS.primary : '#d1d5db',
                                boxShadow: state.isFocused ? `0 0 0 1px ${COLORS.primary}` : 'none',
                                '&:hover': { borderColor: COLORS.primary },
                                fontSize: '0.875rem',
                                minHeight: '42px',
                            }),
                            option: (base, state) => ({
                                ...base,
                                backgroundColor: state.isSelected ? COLORS.primary : state.isFocused ? COLORS.primary100 : 'white',
                                color: state.isSelected ? 'white' : '#374151',
                                fontSize: '0.875rem',
                            }),
                        }}
                    />
                </Campo>
            </SeccionPaso>

        </div>
    );
}