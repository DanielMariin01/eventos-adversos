import { COLORS } from '@/theme';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import Tabla from '@/Components/Tabla';
import Swal from 'sweetalert2';
import { useState } from 'react';
import { Search } from 'lucide-react';

// ── Agregar o quitar un rol de la selección ──
const alternarRol = (actuales, rol) =>
    actuales.includes(rol) ? actuales.filter(r => r !== rol) : [...actuales, rol];

export default function Index({ usuarios, roles }) {

    const [modalAbierto, setModalAbierto] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);
    const [usuarioEditar, setUsuarioEditar] = useState(null);
    const [busqueda, setBusqueda] = useState('');

    const { data: dataEditar, setData: setDataEditar, put, processing: processingEditar, errors: errorsEditar, reset: resetEditar } = useForm({
        name: '',
        email: '',
        password: '',
        roles: [],
    });

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        roles: [],
    });

    const abrirEditar = (usuario) => {
        setUsuarioEditar(usuario);
        setDataEditar('name', usuario.name);
        setDataEditar('email', usuario.email);
        setDataEditar('password', '');
        setDataEditar('roles', usuario.roles ?? []);
        setModalEditar(true);
    };

    const submitEditar = (e) => {
        e.preventDefault();
        put(route('usuarios.update', usuarioEditar.id), {
            onBefore: () => {
                Swal.fire({
                    title: 'Actualizando usuario...',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    html: `
                        <div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:8px 0">
                            <div style="display:flex;gap:12px;align-items:center;">
                                <div style="width:20px;height:20px;background:${COLORS.primary};border-radius:50%;animation:bounce 1.2s ease-in-out infinite;animation-delay:0s;"></div>
                                <div style="width:20px;height:20px;background:${COLORS.primary};border-radius:50%;animation:bounce 1.2s ease-in-out infinite;animation-delay:0.2s;"></div>
                                <div style="width:20px;height:20px;background:${COLORS.primary};border-radius:50%;animation:bounce 1.2s ease-in-out infinite;animation-delay:0.4s;"></div>
                            </div>
                            <p style="color:#9ca3af;font-size:12px;margin:0">Por favor espera un momento...</p>
                        </div>
                        <style>@keyframes bounce{0%, 100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-10px);opacity:1}}</style>
                    `,
                });
            },
            onSuccess: () => {
                resetEditar();
                setModalEditar(false);
                Swal.fire({
                    icon: 'success',
                    title: 'Usuario actualizado',
                    text: 'El usuario fue actualizado correctamente.',
                });
            },
            onError: () => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Ocurrió un error al actualizar el usuario.',
                });
            },
        });
    };

    const submit = (e) => {
        e.preventDefault();

        const camposVacios = [];
        if (!data.name) camposVacios.push('Nombre');
        if (!data.email) camposVacios.push('Correo');
        if (!data.password) camposVacios.push('Contraseña');
        if (data.roles.length === 0) camposVacios.push('Rol (al menos uno)');

        if (camposVacios.length > 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos obligatorios',
                html: `Por favor completa los siguientes campos:<br>${camposVacios.join('<br>')}`,
            });
            return;
        }

        post(route('usuarios.store'), {
            onBefore: () => {
                Swal.fire({
                    title: 'Creando usuario...',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    html: `
                        <div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:8px 0">
                            <div style="display:flex;gap:12px;align-items:center;">
                                <div style="width:20px;height:20px;background:${COLORS.primary};border-radius:50%;animation:bounce 1.2s ease-in-out infinite;animation-delay:0s;"></div>
                                <div style="width:20px;height:20px;background:${COLORS.primary};border-radius:50%;animation:bounce 1.2s ease-in-out infinite;animation-delay:0.2s;"></div>
                                <div style="width:20px;height:20px;background:${COLORS.primary};border-radius:50%;animation:bounce 1.2s ease-in-out infinite;animation-delay:0.4s;"></div>
                            </div>
                            <p style="color:#9ca3af;font-size:12px;margin:0">Por favor espera un momento...</p>
                        </div>
                        <style>@keyframes bounce{0%, 100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-10px);opacity:1}}</style>
                    `,
                });
            },
            onSuccess: () => {
                reset();
                setModalAbierto(false);
                Swal.fire({
                    icon: 'success',
                    title: 'Usuario creado',
                    text: 'El usuario fue creado correctamente.',
                });
            },
            onError: () => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Ocurrió un error al crear el usuario.',
                });
            },
        });
    };

    const eliminar = (id) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: 'Esta acción no se puede deshacer.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: COLORS.primary,
            cancelButtonColor: '#f43f5e',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('usuarios.destroy', id), {
                    onError: (errores) => Swal.fire({
                        icon: 'error',
                        title: 'No se pudo eliminar',
                        text: errores.usuario ?? 'Ocurrió un error al eliminar el usuario.',
                    }),
                });
            }
        });
    };

    // ── Filtro por nombre, correo o rol ──
    const texto = busqueda.trim().toLowerCase();
    const usuariosFiltrados = texto === ''
        ? usuarios
        : usuarios.filter(u =>
            u.name?.toLowerCase().includes(texto) ||
            u.email?.toLowerCase().includes(texto) ||
            (u.roles ?? []).some(rol => rol.toLowerCase().includes(texto))
        );

    // ── Columnas de la tabla ──
    const columnas = [
        { label: 'Nombre', key: 'name' },
        { label: 'Correo', key: 'email' },
        {
            label: 'Rol',
            key: 'roles',
            render: (fila) => (fila.roles ?? []).join(', ') || '—',
        },
    ];

    // ── Acciones de la tabla ──
    const acciones = (fila) => (
        <div className="flex gap-2 justify-center">
            <button
                onClick={() => abrirEditar(fila)}
                className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition"
            >
                Editar
            </button>
            <button
                onClick={() => eliminar(fila.id)}
                className="bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition"
            >
                Eliminar
            </button>
        </div>
    );

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold text-white">Gestión de Usuarios</h2>}>
            <Head title="Usuarios" />

            <div className="max-w-6xl mx-auto py-12 px-6">

                {/* Buscador y botón crear */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div className="flex items-center border-2 border-primary-300 rounded-lg overflow-hidden focus-within:border-primary-500 bg-white sm:w-96">
                        <input
                            type="text"
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                            placeholder="Buscar por nombre, correo o rol..."
                            className="flex-1 px-4 py-3 text-sm focus:outline-none"
                        />
                        <div className="bg-secondary-500 px-3 self-stretch flex items-center"><Search className="w-4 h-4 text-white" /></div>
                    </div>
                    <button
                        onClick={() => setModalAbierto(true)}
                        className="bg-primary-500 hover:bg-primary-600 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition"
                    >
                        + Crear usuario
                    </button>
                </div>

                {/* Tabla */}
                <Tabla
                    columnas={columnas}
                    datos={usuariosFiltrados}
                    acciones={acciones}
                    mensajeVacio={texto === '' ? 'No hay usuarios registrados.' : 'No hay usuarios que coincidan con la búsqueda.'}
                />
            </div>

            {/* Modal Crear */}
            {modalAbierto && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-card shadow-card w-full max-w-lg px-8 py-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-sm font-semibold text-primary-700 uppercase tracking-wider">
                                Crear nuevo usuario
                            </h2>
                            <button
                                onClick={() => { setModalAbierto(false); reset(); }}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <InputLabel value="Nombre completo" />
                                <TextInput
                                    type="text"
                                    placeholder="Nombre completo"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    className="w-full mt-1"
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>
                            <div>
                                <InputLabel value="Correo electrónico" />
                                <TextInput
                                    type="email"
                                    placeholder="Correo electrónico"
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                    className="w-full mt-1"
                                />
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <InputLabel value="Contraseña" />
                                <TextInput
                                    type="password"
                                    placeholder="Contraseña"
                                    value={data.password}
                                    onChange={e => setData('password', e.target.value)}
                                    className="w-full mt-1"
                                />
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                            </div>
                            <div>
                                <InputLabel value="Roles" />
                                <div className="mt-1 grid grid-cols-2 gap-2">
                                    {roles.map(rol => (
                                        <label key={rol} className="flex items-center gap-2 text-sm text-ink capitalize">
                                            <input
                                                type="checkbox"
                                                checked={data.roles.includes(rol)}
                                                onChange={() => setData('roles', alternarRol(data.roles, rol))}
                                                className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                                            />
                                            {rol}
                                        </label>
                                    ))}
                                </div>
                                {errors.roles && <p className="text-red-500 text-xs mt-1">{errors.roles}</p>}
                            </div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2.5 rounded-lg transition duration-150 mt-4 disabled:opacity-50"
                            >
                                Crear usuario
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Editar */}
            {modalEditar && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-card shadow-card w-full max-w-lg px-8 py-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-sm font-semibold text-blue-700 uppercase tracking-wider">
                                Editar usuario
                            </h2>
                            <button
                                onClick={() => { setModalEditar(false); resetEditar(); }}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={submitEditar} className="space-y-4">
                            <div>
                                <InputLabel value="Nombre completo" />
                                <TextInput
                                    type="text"
                                    value={dataEditar.name}
                                    onChange={e => setDataEditar('name', e.target.value)}
                                    className="w-full mt-1"
                                />
                                {errorsEditar.name && <p className="text-red-500 text-xs mt-1">{errorsEditar.name}</p>}
                            </div>
                            <div>
                                <InputLabel value="Correo electrónico" />
                                <TextInput
                                    type="email"
                                    value={dataEditar.email}
                                    onChange={e => setDataEditar('email', e.target.value)}
                                    className="w-full mt-1"
                                />
                                {errorsEditar.email && <p className="text-red-500 text-xs mt-1">{errorsEditar.email}</p>}
                            </div>
                            <div>
                                <InputLabel value="Contraseña (dejar vacío para no cambiar)" />
                                <TextInput
                                    type="password"
                                    value={dataEditar.password}
                                    onChange={e => setDataEditar('password', e.target.value)}
                                    className="w-full mt-1"
                                />
                                {errorsEditar.password && <p className="text-red-500 text-xs mt-1">{errorsEditar.password}</p>}
                            </div>
                            <div>
                                <InputLabel value="Roles" />
                                <div className="mt-1 grid grid-cols-2 gap-2">
                                    {roles.map(rol => (
                                        <label key={rol} className="flex items-center gap-2 text-sm text-ink capitalize">
                                            <input
                                                type="checkbox"
                                                checked={dataEditar.roles.includes(rol)}
                                                onChange={() => setDataEditar('roles', alternarRol(dataEditar.roles, rol))}
                                                className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                                            />
                                            {rol}
                                        </label>
                                    ))}
                                </div>
                                {errorsEditar.roles && <p className="text-red-500 text-xs mt-1">{errorsEditar.roles}</p>}
                            </div>
                            <button
                                type="submit"
                                disabled={processingEditar}
                                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 rounded-lg transition duration-150 mt-4 disabled:opacity-50"
                            >
                                Actualizar usuario
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </AuthenticatedLayout>
    );
}