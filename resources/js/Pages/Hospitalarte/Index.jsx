import { COLORS } from '@/theme';
import { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Tabla from '@/Components/Tabla';
import Swal from 'sweetalert2';
import { Search, ClipboardList, Cpu, XCircle } from 'lucide-react';
import ModalCancelarEvento from '@/Components/Eventos/ModalCancelarEvento';
import ModalAnalisisFarmacovigilancia from '@/Components/Eventos/ModalAnalisisFarmacovigilancia';
import { HiOutlineSpeakerphone, HiOutlineStop, HiOutlineEye } from 'react-icons/hi';
import * as XLSX from 'xlsx';
import { FaFileExcel } from 'react-icons/fa';

// ── Campo de búsqueda con el estilo de marca ──
function Buscador({ value, onChange, placeholder }) {
    return (
        <div className="flex items-center border-2 border-primary-300 rounded-lg overflow-hidden focus-within:border-primary-500">
            <input
                type="text"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="flex-1 px-4 py-3 text-sm focus:outline-none"
            />
            <div className="bg-secondary-500 px-3 self-stretch flex items-center">
                <Search className="w-4 h-4 text-white" />
            </div>
        </div>
    );
}

export default function Index({ eventos, jefes, filtros = {} }) {
    const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
    const [modalAnalisis, setModalAnalisis] = useState(false);
    const [modalCancelar, setModalCancelar] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [busquedaEvento, setBusquedaEvento] = useState(filtros.evento ?? '');
    const [busquedaReportante, setBusquedaReportante] = useState(filtros.reportante ?? '');
    const [busquedaPaciente, setBusquedaPaciente] = useState(filtros.paciente ?? '');
    const [busquedaMedicamento, setBusquedaMedicamento] = useState(filtros.medicamento ?? '');

    // ── Acciones ──
    const conSeleccion = (accion) => () => {
        if (!eventoSeleccionado) {
            return Swal.fire({
                icon: 'info',
                title: 'Selecciona un evento',
                text: 'Debes seleccionar un evento de la tabla para realizar esta acción.',
            });
        }
        accion();
    };

    // ── Redirigir a Tecnovigilancia (el evento sale de esta bandeja) ──
    const redirigirTecnovigilancia = () => {
        Swal.fire({
            title: '¿Redirigir a Tecnovigilancia?',
            text: `El evento #${eventoSeleccionado.id_eventoAdverso} saldrá de esta bandeja y pasará a Tecnovigilancia.`,
            icon: 'question',
            input: 'textarea',
            inputLabel: 'Motivo (opcional)',
            showCancelButton: true,
            confirmButtonColor: COLORS.primary,
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, redirigir',
            cancelButtonText: 'Cancelar',
        }).then(result => {
            if (result.isConfirmed) {
                setCargando(true);
                router.patch(route('hospitalarte.tecnovigilancia', eventoSeleccionado.id_eventoAdverso), {
                    observacion: result.value || null,
                }, {
                    onSuccess: () => {
                        setEventoSeleccionado(null);
                        Swal.fire({ icon: 'success', title: 'Evento redirigido a Tecnovigilancia.' });
                    },
                    onError: (errores) => Swal.fire({ icon: 'error', title: 'No se pudo redirigir', text: Object.values(errores)[0] }),
                    onFinish: () => setCargando(false),
                });
            }
        });
    };

    // ── Columnas de la tabla ──
    const columnas = [
        {
            label: 'Evento',
            key: 'id_eventoAdverso',
            render: (fila) => <span className="font-bold text-primary-600">#{fila.id_eventoAdverso}</span>,
        },
        {
            label: 'Fecha',
            key: 'fecha_evento',
            render: (fila) => <span className="text-xs">{fila.fecha_evento?.split('T')[0] ?? '—'}</span>,
        },
        {
            label: 'Enviado',
            key: 'fecha_envio_hospitalarte',
            render: (fila) => <span className="text-xs">{fila.fecha_envio_hospitalarte?.replace('T', ' ').slice(0, 16) ?? '—'}</span>,
        },
        {
            label: 'Área',
            key: 'area',
            render: (fila) => <span className="text-xs">{fila.area?.nombre ?? '—'}</span>,
        },
        {
            label: 'Medicamentos',
            key: 'medicamentos',
            render: (fila) => (
                <div className="text-xs space-y-1 max-w-xs">
                    {(fila.medicamentos ?? []).length === 0 && <p>—</p>}
                    {(fila.medicamentos ?? []).map(m => (
                        <p key={m.id_medicamento}>
                            <span className="font-semibold">{m.nombre}:</span> {m.descripcion}
                        </p>
                    ))}
                </div>
            ),
        },
        {
            label: 'Reportante',
            key: 'reportante',
            render: (fila) => (
                <div className="flex gap-3 items-start">
                    <div className="text-xs space-y-0.5">
                        <p><span className="font-semibold">Doc:</span> {fila.reportante?.cedula ?? '—'}</p>
                        <p><span className="font-semibold">Nombre:</span> {fila.reportante?.nombres} {fila.reportante?.apellidos}</p>
                        <p><span className="font-semibold">Cargo:</span> {fila.reportante?.cargo ?? '—'}</p>
                    </div>
                    <button
                        onClick={(e) => { e.stopPropagation(); setEventoSeleccionado(fila); setModalAnalisis(true); }}
                        title="Análisis"
                        className="w-8 h-8 rounded-full bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition"
                    >
                        <HiOutlineEye className="w-5 h-5" />
                    </button>
                </div>
            ),
        },
        {
            label: 'Paciente',
            key: 'paciente',
            render: (fila) => (
                <div className="text-xs space-y-0.5">
                    <p><span className="font-semibold">Doc:</span> {fila.paciente?.cedula ?? '—'}</p>
                    <p><span className="font-semibold">Nombre:</span> {fila.paciente?.nombres} {fila.paciente?.apellidos}</p>
                    <p><span className="font-semibold">Edad:</span> {fila.paciente?.edad ?? '—'} {fila.paciente?.edad_unidad ?? ''}</p>
                </div>
            ),
        },
    ];

    // ── Búsqueda en servidor (el resultado vuelve a la primera página) ──
    const esPrimerRender = useRef(true);
    useEffect(() => {
        if (esPrimerRender.current) {
            esPrimerRender.current = false;
            return;
        }
        const timeout = setTimeout(() => {
            router.get(route('hospitalarte.index'), {
                evento: busquedaEvento || undefined,
                reportante: busquedaReportante || undefined,
                paciente: busquedaPaciente || undefined,
                medicamento: busquedaMedicamento || undefined,
            }, { preserveState: true, preserveScroll: true, replace: true });
        }, 400);
        return () => clearTimeout(timeout);
    }, [busquedaEvento, busquedaReportante, busquedaPaciente, busquedaMedicamento]);

    const exportarExcel = async () => {
        const response = await fetch(route('hospitalarte.exportar'));
        const datos = await response.json();

        const ws = XLSX.utils.json_to_sheet(datos);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Hospitalarte');
        XLSX.writeFile(wb, 'Hospitalarte.xlsx');
    };

    const leer = (descripcion) => {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(descripcion);
        utterance.lang = 'es-CO';
        utterance.rate = 0.95;
        const voces = window.speechSynthesis.getVoices();
        const voz =
            voces.find(v => v.lang === 'es-CO' && v.localService) ||
            voces.find(v => v.lang.startsWith('es') && v.localService) ||
            voces.find(v => v.lang.startsWith('es'));
        if (voz) utterance.voice = voz;
        window.speechSynthesis.speak(utterance);
    };

    const detener = () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };

    const claseBoton = 'w-9 h-9 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed';

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold text-white uppercase">Gestión Hospitalarte</h2>}>
            <Head title="Hospitalarte" />

            <div className="max-w-7xl mx-auto py-8 px-6">

                {/* ── Barra de acciones ── */}
                <div className="flex flex-row mb-4">
                    <button onClick={conSeleccion(() => setModalAnalisis(true))} disabled={!eventoSeleccionado}
                        title="Añadir análisis de evento" className={`${claseBoton} bg-primary-500 hover:bg-primary-600`}>
                        <ClipboardList className="w-4 h-4" />
                    </button>
                    <button onClick={conSeleccion(redirigirTecnovigilancia)} disabled={!eventoSeleccionado}
                        title="Redirigir a Tecnovigilancia" className={`${claseBoton} bg-secondary-600 hover:bg-secondary-700`}>
                        <Cpu className="w-4 h-4" />
                    </button>
                    <button onClick={conSeleccion(() => setModalCancelar(true))} disabled={!eventoSeleccionado}
                        title="Cancelar evento" className={`${claseBoton} bg-red-500 hover:bg-red-600`}>
                        <XCircle className="w-4 h-4" />
                    </button>
                    <button onClick={exportarExcel}
                        title="Exportar a Excel" className={`${claseBoton} bg-green-600 hover:bg-green-700`}>
                        <FaFileExcel className="w-4 h-4" />
                    </button>
                </div>

                {/* ── Buscadores ── */}
                <div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
                    <Buscador value={busquedaEvento} onChange={setBusquedaEvento} placeholder="Buscar evento..." />
                    <Buscador value={busquedaReportante} onChange={setBusquedaReportante} placeholder="Buscar reportante..." />
                    <Buscador value={busquedaPaciente} onChange={setBusquedaPaciente} placeholder="Buscar paciente..." />
                    <Buscador value={busquedaMedicamento} onChange={setBusquedaMedicamento} placeholder="Buscar medicamento..." />
                </div>

                {/* ── Tabla ── */}
                <Tabla
                    columnas={columnas}
                    datos={eventos}
                    mensajeVacio="No hay eventos enviados a Hospitalarte."
                    onRowClick={(fila) => setEventoSeleccionado(
                        eventoSeleccionado?.id_eventoAdverso === fila.id_eventoAdverso ? null : fila
                    )}
                    filaSeleccionada={eventoSeleccionado?.id_eventoAdverso}
                    renderExpansion={(fila) => (
                        <div className="flex items-start gap-4">
                            <div className="flex-1 space-y-1">
                                <p className="text-sm">
                                    <span className="font-bold">Descripción: </span>
                                    <span className="text-gray-700">{fila.descripcion}</span>
                                </p>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                <button
                                    onClick={() => leer(fila.descripcion)}
                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-sky-400 rounded-full hover:bg-sky-600 transition"
                                >
                                    <HiOutlineSpeakerphone className="w-4 h-4" /> Leer
                                </button>
                                <button
                                    onClick={detener}
                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-500 rounded-full hover:bg-zinc-600 transition"
                                >
                                    <HiOutlineStop className="w-4 h-4" /> Detener
                                </button>
                            </div>
                        </div>
                    )}
                />

                {eventoSeleccionado && (
                    <p className="mt-2 text-xs text-primary-600">
                        ✓ Evento #{eventoSeleccionado.id_eventoAdverso} seleccionado — haz clic de nuevo para deseleccionar
                    </p>
                )}
            </div>

            {/* ── Modal de análisis (mismo de Farmacovigilancia, enviado a la ruta de Hospitalarte) ── */}
            {modalAnalisis && (
                <ModalAnalisisFarmacovigilancia
                    evento={eventoSeleccionado}
                    jefes={jefes}
                    rutaAnalisis="hospitalarte.analisis"
                    onClose={() => setModalAnalisis(false)}
                />
            )}

            {modalCancelar && (
                <ModalCancelarEvento evento={eventoSeleccionado} jefes={jefes} onClose={() => setModalCancelar(false)} />
            )}

            {cargando && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-100/85">
                    <div className="w-12 h-12 rounded-full border-4 border-secondary-500 border-t-transparent animate-spin" />
                </div>
            )}
        </AuthenticatedLayout>
    );
}
