import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { LayoutDashboard, Users, FileText, Menu, X, LogOut, ClipboardCheck, MapPin, ClipboardList, XCircle, Cpu, Pill, Tags, History, Package, Building2, FilePlus, ArrowLeft } from 'lucide-react';
import ChatBot from '@/Components/ChatBot';

export default function AuthenticatedLayout({ header, children, sinMenu = false }) {
    const user = usePage().props.auth.user;
    const roles = usePage().props.auth.roles ?? [];
    const inicio = usePage().props.auth.inicio ?? '/';
    const rutaActual = usePage().url.split('?')[0];
    const esActivo = (url) => { try { return new URL(url).pathname === rutaActual; } catch { return false; } };
    const enFormulario = esActivo(route('eventos.create'));
    const inicioEsFormulario = esActivo(inicio) || inicio === route('eventos.create');
    const [sidebarAbierto, setSidebarAbierto] = useState(false);

    const menus = [
        {
            title: 'Dashboard',
            url: route('dashboard'),
            icon: LayoutDashboard,
            roles: ['administrador', 'calidad'],
        },
        {
            title: 'Categorías',
            url: route('categorias.index'),
            icon: Tags,
            roles: ['administrador', 'gestor_usuarios'],
        },
        {
            title: 'Áreas',
            url: route('areas.index'),
            icon: MapPin,
            roles: ['administrador', 'gestor_usuarios'],
        },
        {
            title: 'Usuarios',
            url: route('usuarios.index'),
            icon: Users,
            roles: ['administrador', 'gestor_usuarios'],
        },
        {
            title: 'Auditoría',
            url: route('auditoria.index'),
            icon: History,
            roles: ['administrador'],
        },
        {
            title: 'Eventos Adversos',
            url: route('eventos.index'),
            icon: FileText,
            roles: ['administrador', 'calidad'],
        },
        {
            title: 'Tecnovigilancia',
            url: route('tecnovigilancia.index'),
            icon: Cpu,
            roles: ['administrador', 'calidad', 'tecnovigilancia'],
        },
        {
            title: 'Farmacovigilancia',
            url: route('farmacovigilancia.index'),
            icon: Pill,
            roles: ['administrador', 'farmacovigilancia'],
        },
        {
            title: 'Hospitalarte',
            url: route('hospitalarte.index'),
            icon: Building2,
            roles: ['administrador', 'hospitalarte'],
        },
        {
            title: 'Implantables',
            url: route('implantables.index'),
            icon: Package,
            roles: ['administrador', 'implantables'],
        },
        {
            title: 'Planes de Mejora',
            url: route('mejoras.index'),
            icon: ClipboardCheck,
            roles: ['administrador', 'calidad', 'tecnovigilancia', 'farmacovigilancia'],
        },
        {
            title: 'Mis Eventos',
            url: route('eventos.mis'),
            icon: ClipboardList,
            roles: ['jefe', 'administrador'],
        },
        {
            title: 'Eventos Cancelados',
            url: route('eventos.cancelados'),
            icon: XCircle,
            roles: ['administrador', 'calidad', 'tecnovigilancia', 'farmacovigilancia'],
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50">

            {!sinMenu && (<>
            {/* Overlay */}
            {sidebarAbierto && (
                <div
                    className="fixed inset-0 bg-black/50 z-30"
                    onClick={() => setSidebarAbierto(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-40 bg-primary-800 text-white flex flex-col overflow-hidden shadow-xl transition-all duration-300 ease-in-out ${sidebarAbierto ? "w-64" : "w-16"}`}>
                {/* Encabezado: logo y cierre solo con el menú abierto; cerrado queda el carril de iconos */}
                <div className="relative flex items-center justify-center h-20 border-b border-primary-700 flex-shrink-0">
                    {sidebarAbierto && (
                        <>
                            <Link href={inicio} className="bg-white rounded-lg px-2 py-1">
                                <ApplicationLogo className="h-12 w-auto" />
                            </Link>
                            <button onClick={() => setSidebarAbierto(false)} className="absolute right-4 text-primary-200 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </>
                    )}
                </div>

                <nav className={`py-4 space-y-1 flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-teal ${sidebarAbierto ? 'px-4' : 'px-2'}`}>
                    {menus
                        .filter(item => item.roles.some(r => roles.includes(r)))
                        .map(item => (
                            <Link
                                key={item.title}
                                href={item.url}
                                title={item.title}
                                onClick={() => setSidebarAbierto(false)}
                                className={`flex items-center gap-3 py-2.5 rounded-lg text-white transition ${esActivo(item.url) ? "bg-secondary-600" : "hover:bg-primary-600"} ${sidebarAbierto ? 'px-3' : 'justify-center'}`}
                            >
                                <item.icon className="w-5 h-5 flex-shrink-0" />
                                {sidebarAbierto && <span className="text-sm font-medium whitespace-nowrap">{item.title}</span>}
                            </Link>
                        ))}
                </nav>

                <div className={`flex-shrink-0 py-4 border-t border-primary-700 ${sidebarAbierto ? 'px-4' : 'px-2 flex justify-center'}`}>
                    {sidebarAbierto && <div className="text-xs text-primary-200 mb-3">{user.name}</div>}
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        title="Cerrar sesión"
                        className="flex items-center gap-2 text-sm text-red-300 hover:text-red-200 transition"
                    >
                        <LogOut className="w-4 h-4" />
                        {sidebarAbierto && 'Cerrar sesión'}
                    </Link>
                </div>
            </div>

            </>)}

            {/* Contenido (deja espacio al carril de iconos) */}
            <div className={sinMenu ? "" : "pl-16"}>

            {/* Navbar */}
            <nav className="bg-white border-b border-gray-100 shadow-navbar sticky top-0 z-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-20 items-center justify-between">
                        <div className="flex items-center gap-4">
                            {!sinMenu && (<button
                                onClick={() => setSidebarAbierto(true)}
                                className="text-gray-500 hover:text-gray-700 transition"
                            >
                                <Menu className="w-6 h-6" />
                            </button>)}
                            <Link href={inicio}>
                                <ApplicationLogo className="h-14 w-auto" />
                            </Link>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Acceso rápido al reporte (cualquier rol puede reportar) y regreso al panel */}
                            {!enFormulario ? (
                                <Link
                                    href={route('eventos.create')}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-secondary-600 hover:text-secondary-700 transition"
                                >
                                    <FilePlus className="w-4 h-4" />
                                    <span className="hidden sm:inline">¿Quieres reportar un evento?</span>
                                </Link>
                            ) : !inicioEsFormulario && (
                                <Link
                                    href={inicio}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-secondary-600 hover:text-secondary-700 transition"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    <span className="hidden sm:inline">Volver a mi panel</span>
                                </Link>
                            )}
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900">
                                        <img
                                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                                            alt={user.name}
                                            className="w-8 h-8 rounded-full"
                                        />
                                        {user.name}
                                        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')}>Perfil</Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button">
                                        Cerrar sesión
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-primary-600 shadow">
                    <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}
            <main>{children}</main>
            </div>
        </div>
    );
}