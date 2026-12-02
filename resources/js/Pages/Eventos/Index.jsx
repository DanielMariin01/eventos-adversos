import { COLORS } from '@/theme';
import { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Tabla from '@/Components/Tabla';
import Swal from 'sweetalert2';
import { Search, ClipboardList, XCircle, RefreshCw, Lock, Filter, MapPin } from 'lucide-react';
import ModalAnalisis from '@/Components/Eventos/ModalAnalisis';
import ModalAnalisisTecnovigilancia from '@/Components/Eventos/ModalAnalisisTecnovigilancia';
import ModalAnalisisFarmacovigilancia from '@/Components/Eventos/ModalAnalisisFarmacovigilancia';
import ModalCambiarTipo from '@/Components/Eventos/ModalCambiarTipo';
import ModalCambiarArea from '@/Components/Eventos/ModalCambiarArea';
import { HiOutlineSpeakerphone } from 'react-icons/hi';
import { HiOutlineStop } from 'react-icons/hi';
import { HiOutlineSearch, HiOutlineEye } from 'react-icons/hi';
import ModalCancelarEvento from '@/Components/Eventos/ModalCancelarEvento';
import * as XLSX from 'xlsx';
import { FaFileExcel } from 'react-icons/fa';

const BADGE_ESTADO = {
    en_proceso: 'bg-yellow-500 text-white',
    analizado: 'bg-blue-500 text-white',
    procesado: 'bg-green-500 text-white',
    cancelado: 'bg-red-500 text-white',
    en_mejora: 'bg-primary-500 text-white',
};

const LABEL_ESTADO = {
    en_proceso: 'En Proceso',
    analizado: 'Analizado',
    procesado: 'Procesado',
    cancelado: 'Cancelado',
    en_mejora: 'En Mejora',
};


export default function Index({ eventos, categorias, jefes, areas, filtros = {} }) {
    const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [modalAnalisis, setModalAnalisis] = useState(false);
    const [modalTipo, setModalTipo] = useState(false);
    const [busquedaEvento, setBusquedaEvento] = useState(filtros.evento ?? '');
    const [busquedaReportante, setBusquedaReportante] = useState(filtros.reportante ?? '');
    const [busquedaPaciente, setBusquedaPaciente] = useState(filtros.paciente ?? '');
    const [cargando, setCargando] = useState(false);
    const [modalArea, setModalArea] = useState(false);
    const [filtroEstado, setFiltroEstado] = useState(filtros.estado ?? '');
    const [modalCancelar, setModalCancelar] = useState(false);

    // ── Acciones ──
    const abrirAnalisis = () => {
        if (!eventoSeleccionado) return alertSeleccionar();
        setModalAnalisis(true);
    };

    const cerrarAnalisis = () => {
        if (!eventoSeleccionado) return alertSeleccionar();
        Swal.fire({
            title: '¿Cerrar análisis?',
            text: 'El evento pasará a estado Procesado.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: COLORS.primary,
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, cerrar',
            cancelButtonText: 'Cancelar',
        }).then(result => {
            if (result.isConfirmed) {
                setCargando(true);
                router.patch(route('eventos.cerrar', eventoSeleccionado.id_eventoAdverso), {}, {
                    onSuccess: () => {
                        setCargando(false);
                        setEventoSeleccionado(null);
                        Swal.fire({ icon: 'success', title: 'Evento cerrado correctamente.' });
                    },
                    onFinish: () => setCargando(false),
                });
            }
        });
    };

    const cancelarEvento = (fila) => {
        setEventoSeleccionado(fila);
        setModalCancelar(true);
    };
    const abrirCambiarTipo = () => {
        if (!eventoSeleccionado) return alertSeleccionar();
        setModalTipo(true);
    };
    const abrirCambiarArea = () => {
        if (!eventoSeleccionado) return alertSeleccionar();
        setModalArea(true);
    };

    const alertSeleccionar = () => {
        Swal.fire({
            icon: 'info',
            title: 'Selecciona un evento',
            text: 'Debes seleccionar un evento de la tabla para realizar esta acción.',
        });
    };

    // ── Columnas de la tabla ──
    const columnas = [
        {
            label: 'Evento',
            key: 'id_eventoAdverso',
            render: (fila) => (
                <span className="font-bold text-primary-600">#{fila.id_eventoAdverso}</span>
            ),
        },
        {
            label: 'Fecha',
            key: 'fecha_evento',
            render: (fila) => (
                <span className="text-xs">{fila.fecha_evento?.split('T')[0] ?? '—'}</span>
            ),
        },
        {
            label: 'Creación',
            key: 'created_at',
            render: (fila) => (
                <span className="text-xs">{fila.created_at?.replace('T', ' ').slice(0, 16) ?? '—'}</span>
            ),
        },
        {
            label: 'Detalle',
            key: 'detalle',
            render: (fila) => (
                <div className="text-xs space-y-0.5">
                    <p><span className="font-semibold">Área:</span> {fila.area?.nombre ?? '—'}</p>
                    <p><span className="font-semibold">Tipo:</span> {fila.categoria?.nombre ?? '—'}</p>
                </div>
            ),
        },
        {
            label: 'Reportante',
            key: 'reportante',
            render: (fila) => (
                <div className="flex gap-3 items-center">


                    {/* Datos del reportante */}
                    <div className="text-xs space-y-0.5">
                        <p><span className="font-semibold">Doc:</span> {fila.reportante?.cedula ?? '—'}</p>
                        <p><span className="font-semibold">Nombre:</span> {fila.reportante?.nombres} {fila.reportante?.apellidos}</p>
                        <p><span className="font-semibold">Cargo:</span> {fila.reportante?.cargo ?? '—'}</p>
                        <p><span className="font-semibold">Empresa:</span> {fila.reportante?.empresa ?? '—'}</p>
                    </div>
                    {/* Iconos apilados */}
                    <div className="flex flex-col ml-auto flex-shrink-0">
                        <button
                            onClick={(e) => { e.stopPropagation(); setEventoSeleccionado(fila); setModalAnalisis(true); }}
                            title="Análisis"
                            className="w-8 h-8 rounded-t-full bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition"
                        >
                            <HiOutlineEye className="w-5 h-5" />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); setEventoSeleccionado(fila); setModalArea(true); }}
                            title="Cambiar área"
                            className="w-8 h-8 bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center transition"
                        >
                            <MapPin className="w-4 h-4" />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); setEventoSeleccionado(fila); setModalTipo(true); }}
                            title="Cambiar tipo"
                            className="w-8 h-8 rounded-b-full bg-secondary-600 hover:bg-secondary-700 text-white flex items-center justify-center transition"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>

                    </div>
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
                    <p><span className="font-semibold">Entidad:</span> {fila.paciente?.entidad ?? '—'}</p>
                </div>
            ),
        },
        {
            label: 'Estado',
            key: 'estado',
            render: (fila) => (
                <span className={`inline-block whitespace-nowrap px-2 py-1.5 rounded-md text-xs font-bold uppercase ${BADGE_ESTADO[fila.estado] ?? 'bg-gray-100 text-gray-600'}`}>
                    {LABEL_ESTADO[fila.estado] ?? fila.estado}
                </span>
            ),
        },
    ];

    // Filtra por búsqueda
    // ── Búsqueda en servidor (a través de todas las páginas; el resultado vuelve a la primera) ──
    const eventosFiltrados = eventos;
    const esPrimerRender = useRef(true);
    useEffect(() => {
        if (esPrimerRender.current) {
            esPrimerRender.current = false;
            return;
        }
        const timeout = setTimeout(() => {
            router.get(route('eventos.index'), {
                evento: busquedaEvento || undefined,
                reportante: busquedaReportante || undefined,
                paciente: busquedaPaciente || undefined,
                estado: filtroEstado || undefined,
            }, { preserveState: true, preserveScroll: true, replace: true });
        }, 400);
        return () => clearTimeout(timeout);
    }, [busquedaEvento, busquedaReportante, busquedaPaciente, filtroEstado]);

    const exportarExcel = async () => {
        const response = await fetch(route('eventos.exportar'));
        const datos = await response.json();

        const ws = XLSX.utils.json_to_sheet(datos);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Eventos');
        XLSX.writeFile(wb, 'Eventos_Adversos.xlsx');
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold text-white uppercase">Gestión de Eventos Adversos</h2>}>
            <Head title="Eventos Adversos" />

            <div className="max-w-7xl mx-auto py-8 px-6">

                {/* ── Barra de acciones ── */}
                <div className="flex flex-row mb-4">
                    <button
                        onClick={abrirAnalisis}
                        disabled={!eventoSeleccionado}
                        title=" Añadir Análisis de evento"
                        className="w-9 h-9 rounded-l-xs bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ClipboardList className="w-4 h-4" />
                    </button>

                    <button
                        onClick={cerrarAnalisis}
                        disabled={!eventoSeleccionado}
                        title="Cerrar análisis"
                        className="w-9 h-9 bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Lock className="w-4 h-4" />
                    </button>
                    <button
                        onClick={abrirCambiarArea}
                        disabled={!eventoSeleccionado}
                        title="Cambiar área"
                        className="w-9 h-9 bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <MapPin className="w-4 h-4" />
                    </button>
                    <button
                        onClick={abrirCambiarTipo}
                        disabled={!eventoSeleccionado}
                        title="Cambiar tipo de evento"
                        className="w-9 h-9 bg-secondary-600 hover:bg-secondary-700 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>

                    <button
                        onClick={() => cancelarEvento(eventoSeleccionado)}
                        disabled={!eventoSeleccionado}
                        title="Cancelar evento"
                        className="w-9 h-9 bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <XCircle className="w-4 h-4" />
                    </button>

                    <button
                        onClick={exportarExcel}
                        title="Exportar a Excel"
                        className="w-9 h-9 rounded-r-xs bg-green-600 hover:bg-green-700 text-white flex items-center justify-center transition"
                    >
                        <FaFileExcel className="w-4 h-4" />
                    </button>
                </div>
                {/* ── Buscador ── */}
                <div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="flex items-center border-2 border-primary-300 rounded-lg overflow-hidden focus-within:border-primary-500">
                        <input
                            type="text"
                            value={busquedaEvento}
                            onChange={e => setBusquedaEvento(e.target.value)}
                            placeholder="Buscar evento..."
                            className="flex-1 px-4 py-3 text-sm focus:outline-none"
                        />
                        <div className="bg-secondary-500 px-3 self-stretch flex items-center">
                            <Search className="w-4 h-4 text-white" />
                        </div>
                    </div>

                    <div className="flex items-center border-2 border-primary-300 rounded-lg overflow-hidden focus-within:border-primary-500">
                        <input
                            type="text"
                            value={busquedaReportante}
                            onChange={e => setBusquedaReportante(e.target.value)}
                            placeholder="Buscar reportante..."
                            className="flex-1 px-4 py-3 text-sm focus:outline-none"
                        />
                        <div className="bg-secondary-500 px-3 self-stretch flex items-center">
                            <Search className="w-4 h-4 text-white" />
                        </div>
                    </div>

                    <div className="flex items-center border-2 border-primary-300 rounded-lg overflow-hidden focus-within:border-primary-500">
                        <input
                            type="text"
                            value={busquedaPaciente}
                            onChange={e => setBusquedaPaciente(e.target.value)}
                            placeholder="Buscar paciente..."
                            className="flex-1 px-4 py-3 text-sm focus:outline-none"
                        />
                        <div className="bg-secondary-500 px-3 self-stretch flex items-center">
                            <Search className="w-4 h-4 text-white" />
                        </div>
                    </div>
                    <div className="flex items-center border-2 border-primary-300 rounded-lg overflow-hidden focus-within:border-primary-500">
                        <select
                            value={filtroEstado}
                            onChange={e => setFiltroEstado(e.target.value)}
                            className="flex-1 px-4 py-3 text-sm focus:outline-none bg-white"
                        >
                            <option value="">Todos los estados</option>
                            <option value="en_proceso">En Proceso</option>
                            <option value="procesado">Procesado</option>

                        </select>
                        <div className="bg-secondary-500 px-3 self-stretch flex items-center flex-shrink-0">
                            <Filter className="w-4 h-4 text-white" />
                        </div>
                    </div>
                </div>

                {/* ── Tabla ── */}
                <Tabla
                    columnas={columnas}
                    datos={eventosFiltrados}
                    mensajeVacio="No hay eventos adversos registrados."
                    onRowClick={(fila) => setEventoSeleccionado(
                        eventoSeleccionado?.id_eventoAdverso === fila.id_eventoAdverso ? null : fila
                    )}
                    filaSeleccionada={eventoSeleccionado?.id_eventoAdverso}
                    renderExpansion={(fila) => {
                        const leer = () => {
                            if ('speechSynthesis' in window) {
                                window.speechSynthesis.cancel();
                                const utterance = new SpeechSynthesisUtterance(fila.descripcion);
                                utterance.lang = 'es-CO';
                                utterance.rate = 0.95;   // ligeramente por debajo de 1 suena menos robótico
                                utterance.pitch = 1;     // 1 = tono natural (0 suena muy grave/artificial)
                                utterance.volume = 1;

                                const voces = window.speechSynthesis.getVoices();

                                // Prioridad: voz local es-CO > voz local es-* > cualquier voz es-*
                                const vozEspanol =
                                    voces.find(v => v.lang === 'es-CO' && v.localService) ||
                                    voces.find(v => v.lang.startsWith('es') && v.localService) ||
                                    voces.find(v => v.lang.startsWith('es'));

                                if (vozEspanol) utterance.voice = vozEspanol;

                                window.speechSynthesis.speak(utterance);
                            }
                        };

                        const detener = () => {
                            if ('speechSynthesis' in window) {
                                window.speechSynthesis.cancel();
                            }
                        };

                        return (
                            <div className="flex items-start gap-4">
                                <div className="flex-1">
                                    <span className="font-bold text-sm">Descripción: </span>
                                    <span className="text-sm text-gray-700">{fila.descripcion}</span>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                    <button
                                        onClick={leer}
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
                        );
                    }}
                />

                {eventoSeleccionado && (
                    <p className="mt-2 text-xs text-primary-600">
                        ✓ Evento #{eventoSeleccionado.id_eventoAdverso} seleccionado — haz clic de nuevo para deseleccionar
                    </p>
                )}
            </div>

            {/* ── Modal Análisis ── */}
            {
                modalAnalisis && (
                    eventoSeleccionado?.categoria?.nombre === 'Tecnovigilancia' ? (
                        <ModalAnalisisTecnovigilancia
                            evento={eventoSeleccionado}
                            jefes={jefes}
                            onClose={() => setModalAnalisis(false)}
                        />
                    ) : eventoSeleccionado?.categoria?.nombre === 'Farmacovigilancia' ? (
                        <ModalAnalisisFarmacovigilancia
                            evento={eventoSeleccionado}
                            jefes={jefes}
                            onClose={() => setModalAnalisis(false)}
                        />
                    ) : (
                        <ModalAnalisis
                            evento={eventoSeleccionado}
                            jefes={jefes}
                            onClose={() => setModalAnalisis(false)}
                        />
                    )
                )
            }

            {/* ── Modal Cambiar Tipo ── */}
            {
                modalTipo && (
                    <ModalCambiarTipo
                        evento={eventoSeleccionado}
                        categorias={categorias}
                        onClose={() => setModalTipo(false)}
                    />
                )
            }

            {
                modalCancelar && (
                    <ModalCancelarEvento
                        evento={eventoSeleccionado}
                        jefes={jefes}
                        onClose={() => setModalCancelar(false)}
                    />
                )
            }
            {modalArea && (
                <ModalCambiarArea
                    evento={eventoSeleccionado}
                    areas={areas}
                    onClose={() => setModalArea(false)}
                />
            )}
            {/* Loading overlay */}
            {
                cargando && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-100/85">
                        <div className="relative w-[150px] h-[73px]">
                            <svg viewBox="0 0 150 73" height="73px" width="150px" xmlns="http://www.w3.org/2000/svg">
                                <polyline
                                    points="0,45.486 38.514,45.486 44.595,33.324 50.676,45.486 57.771,45.486 62.838,55.622 71.959,9 80.067,63.729 84.122,45.486 97.297,45.486 103.379,40.419 110.473,45.486 150,45.486"
                                    strokeMiterlimit="10"
                                    strokeWidth="3"
                                    stroke={COLORS.secondary}
                                    fill="none"
                                />
                            </svg>
                            <div className="absolute inset-0 bg-slate-100 animate-[heartRateIn_2.5s_linear_infinite]"
                                style={{ left: 0, right: 'auto' }} />
                            <div className="absolute top-0 h-full bg-slate-100 animate-[heartRateOut_2.5s_linear_infinite]"
                                style={{ width: '120%', left: '-120%' }} />
                        </div>
                    </div>
                )
            }


        </AuthenticatedLayout >
    );
}