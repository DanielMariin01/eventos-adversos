<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Archivo;
use App\Models\Categoria;
use App\Models\EventoAdverso;
use App\Models\Reportante;
use App\Models\Paciente;
use App\Models\Implantable;
use App\Models\Tecnovigilancia;
use App\Models\Medicamento;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Models\Revision;
use App\Mail\EventoReportado;
use App\Http\Controllers\Concerns\BuscaEventos;
use App\Mail\AnalisisRealizado;
use App\Mail\EventoRedirigidoTecnovigilancia;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class EventoController extends Controller
{
    use BuscaEventos;

    // ── Categorías que puede gestionar cada rol (administrador: todas) ──
    // Con varios roles se suman las categorías de cada uno. Un usuario sin ninguno de estos roles
    // (p. ej. solo jefe) no tiene restricción por categoría.
    private const CATEGORIAS_POR_ROL = [
        'calidad'           => ['Seguridad del Paciente', 'IAAS'],
        'tecnovigilancia'   => ['Tecnovigilancia'],
        'implantables'      => ['Implantables'],
        'farmacovigilancia' => ['Farmacovigilancia'],
        'hospitalarte'      => ['Farmacovigilancia'],
    ];

    private function categoriasPermitidas(): ?array
    {
        $user = Auth::user();

        if ($user->hasRole('administrador')) {
            return null;
        }

        $categorias = [];
        foreach (self::CATEGORIAS_POR_ROL as $rol => $lista) {
            if ($user->hasRole($rol)) {
                $categorias = array_merge($categorias, $lista);
            }
        }

        return $categorias ?: null;
    }

    // Categorías visibles en las LISTAS de Eventos Adversos, Cancelados y Excel.
    // Si el usuario tiene rol calidad, ahí solo ve Seguridad del Paciente e IAAS aunque tenga otros roles
    // (los eventos de Tecnovigilancia/Farmacovigilancia se atienden en sus módulos). Las acciones sobre un
    // evento concreto (autorizarEvento) siguen sumando las categorías de todos sus roles.
    private function categoriasListado(): ?array
    {
        $user = Auth::user();

        if (!$user->hasRole('administrador') && $user->hasRole('calidad')) {
            return self::CATEGORIAS_POR_ROL['calidad'];
        }

        return $this->categoriasPermitidas();
    }

    private function filtrarPorRol($query)
    {
        $categorias = $this->categoriasListado();

        if ($categorias !== null) {
            $query->whereHas('categoria', fn($q) => $q->whereIn('nombre', $categorias));
        }

        return $query;
    }

    // Acciones del jefe (Mis Eventos, subir evidencia): no disponibles para un usuario que solo
    // tiene roles de tecnovigilancia/farmacovigilancia, salvo que además sea jefe.
    private function soloCalidadOJefe(): void
    {
        $user = Auth::user();

        abort_if(
            $user->hasAnyRole(['tecnovigilancia', 'farmacovigilancia', 'hospitalarte'])
                && !$user->hasAnyRole(['administrador', 'calidad', 'jefe']),
            403
        );
    }

    private function autorizarEvento(EventoAdverso $evento): void
    {
        $categorias = $this->categoriasPermitidas();

        abort_if(
            $categorias !== null && !in_array($evento->categoria?->nombre, $categorias, true),
            403,
            'Solo puedes gestionar eventos de: ' . implode(', ', $categorias ?? []) . '.'
        );
    }

    // ── Paso 0: Selección de categoría ──
    public function create()
    {
        $categorias = Categoria::where('activo', 1)->get();

        return Inertia::render('Eventos/Create', [
            'categorias' => $categorias,
        ]);
    }

    // ── Paso 0.5: Selección de área ──
    public function seleccionarArea(Request $request)
    {
        $request->validate([
            'fk_categoria' => 'required|exists:categorias,id_categoria',
        ]);

        $categoria = Categoria::findOrFail($request->fk_categoria);

        // Si la categoría tiene áreas asignadas en area_categoria, se muestran
        // solo esas. Si no tiene ninguna, se muestran todas las áreas activas
        // (comportamiento por defecto, igual que antes).
        $areasAsignadas = $categoria->areas()->where('activo', 1)->with('jefe')->get();

        $areas = $areasAsignadas->isNotEmpty()
            ? $areasAsignadas
            : Area::with('jefe')->where('activo', 1)->get();

        return response()->json(['areas' => $areas]);
    }

    // ── Buscar reportante por cédula ──
    public function buscarReportante(string $cedula)
    {
        $reportante = Reportante::where('cedula', $cedula)->first();

        if (!$reportante) return response()->json(null);

        return response()->json([
            'nombres'   => $reportante->nombres,
            'apellidos' => $reportante->apellidos,
            'cargo'     => $reportante->cargo,
            'empresa'   => $reportante->empresa,
        ]);
    }

    // ── Buscar paciente por cédula ──
    public function buscarPaciente(string $cedula)
    {
        $paciente = Paciente::where('cedula', $cedula)->first();

        if (!$paciente) return response()->json(null);

        return response()->json([
            'nombres'     => $paciente->nombres,
            'apellidos'   => $paciente->apellidos,
            'sexo'        => $paciente->sexo,
            'telefono'    => $paciente->telefono,
            'edad'        => $paciente->edad,
            'edad_unidad' => $paciente->edad_unidad,
            'entidad'     => $paciente->entidad,
        ]);
    }

    // ── Guardar evento adverso ──
    public function store(Request $request)
    {
        $categoriaSeleccionada = Categoria::find($request->fk_categoria);
        $esImplantable = $categoriaSeleccionada?->nombre === 'Implantables';
        $esTecnovigilancia = $categoriaSeleccionada?->nombre === 'Tecnovigilancia';
        $esFarmacovigilancia = $categoriaSeleccionada?->nombre === 'Farmacovigilancia';
        $reglaFarma = $esFarmacovigilancia ? 'required' : 'nullable';
        $reglaImplantable = $esImplantable ? 'required' : 'nullable';
        $reglaTecno = $esTecnovigilancia ? 'required' : 'nullable';

        $request->validate([
            'fk_categoria'    => 'required|exists:categorias,id_categoria',
            'fk_area'         => 'required|exists:areas,id_area',
            'rep_cedula'      => 'required|string|max:20',
            'rep_nombres'     => 'required|string|max:100',
            'rep_apellidos'   => 'required|string|max:100',
            'rep_cargo'       => 'nullable|string|max:100',
            'rep_empresa'     => 'nullable|string|max:100',
            'pac_cedula'      => 'nullable|string|max:20',
            'pac_nombres'     => 'required|string|max:100',
            'pac_apellidos'   => 'required|string|max:100',
            'pac_sexo'        => 'nullable|in:Masculino,Femenino',
            'pac_telefono'    => 'nullable|string|max:20',
            'pac_edad'        => 'nullable|integer|min:0|max:120',
            'pac_edad_unidad' => 'nullable|string|max:10',
            'pac_entidad'     => 'nullable|string|max:100',
            'fecha_evento'    => 'required|date',
            'descripcion'     => 'required|string',

            // Registro de implantables (solo obligatorios si la categoría es "Implantables")
            'imp_procedimiento_cx'           => "{$reglaImplantable}|string|max:255",
            'imp_nombre_cirujano'            => "{$reglaImplantable}|string|max:150",
            'imp_especialidad'               => "{$reglaImplantable}|string|max:150",
            'imp_descripcion_material'       => "{$reglaImplantable}|string",
            'imp_marca'                      => "{$reglaImplantable}|string|max:150",
            'imp_registro_invima'            => "{$reglaImplantable}|string|max:100",
            'imp_serie'                      => "{$reglaImplantable}|string|max:100",
            'imp_lote'                       => "{$reglaImplantable}|string|max:100",
            'imp_fecha_vencimiento'          => "{$reglaImplantable}|date",

            // Farmacovigilancia (obligatorio mínimo un medicamento si la categoría es "Farmacovigilancia")
            'medicamentos'                => $esFarmacovigilancia ? 'required|array|min:1' : 'nullable|array',
            'medicamentos.*.nombre'       => "{$reglaFarma}|string|max:255",
            'medicamentos.*.descripcion'  => "{$reglaFarma}|string",

            // Tecnovigilancia (solo obligatorios si la categoría es "Tecnovigilancia")
            'tec_diagnostico_inicial'     => "{$reglaTecno}|string",
            'tec_nombre_dispositivo'      => "{$reglaTecno}|string|max:255",
            'tec_marca'                   => "{$reglaTecno}|string|max:150",
            'tec_modelo'                  => "{$reglaTecno}|string|max:150",
            'tec_serie'                   => "{$reglaTecno}|string|max:100",
            'tec_area_funcionamiento_dm'  => "{$reglaTecno}|string|max:150",
            'tec_uso_mas_de_una_vez'      => "{$reglaTecno}|in:si,no",
            'tec_deteccion_evento'        => "{$reglaTecno}|in:Antes del uso del DM,Durante el uso del DM,Después del uso del DM",
            'tec_clasificacion'           => "{$reglaTecno}|in:Evento adverso no serio,Evento adverso serio,Incidente adverso no serio,Incidente adverso serio",
            'tec_desenlace'               => [
                $reglaTecno,
                'string',
                Rule::in([
                    'Muerte',
                    'Enfermedad o daño que amenace la vida',
                    'Daño de una función o estructura corporal',
                    'Hospitalización inicial o prolongada',
                    'Requiere intervención médica o quirúrgica, para prevenir un daño permanente de una estructura o función corporal',
                    'No hubo daño',
                    'Otro',
                ]),
            ],
        ]);

        $reportante = Reportante::updateOrCreate(
            ['cedula' => $request->rep_cedula],
            [
                'nombres'   => $request->rep_nombres,
                'apellidos' => $request->rep_apellidos,
                'cargo'     => $request->rep_cargo,
                'empresa'   => $request->rep_empresa,
            ]
        );

        $paciente = Paciente::updateOrCreate(
            ['cedula' => $request->pac_cedula ?? uniqid('pac_')],
            [
                'nombres'     => $request->pac_nombres,
                'apellidos'   => $request->pac_apellidos,
                'sexo'        => $request->pac_sexo,
                'telefono'    => $request->pac_telefono,
                'edad'        => $request->pac_edad,
                'edad_unidad' => $request->pac_edad_unidad ?? 'Años',
                'entidad'     => $request->pac_entidad,
            ]
        );

        $evento = EventoAdverso::create([
            'fk_categoria'  => $request->fk_categoria,
            'fk_area'       => $request->fk_area,
            'fk_reportante' => $reportante->id_reportante,
            'fk_paciente'   => $paciente->id_paciente,
            'fecha_evento'  => $request->fecha_evento,
            'descripcion'   => $request->descripcion,
            'estado'        => 'en_proceso',
            'fk_usuario'    => Auth::id(),
        ]);

        if ($esImplantable) {
            Implantable::create([
                'fk_evento'                   => $evento->id_eventoAdverso,
                'procedimiento_cx'            => $request->imp_procedimiento_cx,
                'nombre_cirujano'             => $request->imp_nombre_cirujano,
                'especialidad'                => $request->imp_especialidad,
                'descripcion_material'        => $request->imp_descripcion_material,
                'marca'                       => $request->imp_marca,
                'registro_invima'             => $request->imp_registro_invima,
                'serie'                       => $request->imp_serie,
                'lote'                        => $request->imp_lote,
                'fecha_vencimiento'           => $request->imp_fecha_vencimiento,
                'nombre_funcionario_reporta'  => trim($reportante->nombres . ' ' . $reportante->apellidos),
            ]);
        }

        if ($esTecnovigilancia) {
            Tecnovigilancia::create([
                'fk_evento'               => $evento->id_eventoAdverso,
                'diagnostico_inicial'     => $request->tec_diagnostico_inicial,
                'nombre_dispositivo'      => $request->tec_nombre_dispositivo,
                'marca'                   => $request->tec_marca,
                'modelo'                  => $request->tec_modelo,
                'serie'                   => $request->tec_serie,
                'area_funcionamiento_dm'  => $request->tec_area_funcionamiento_dm,
                'uso_mas_de_una_vez'      => $request->tec_uso_mas_de_una_vez === 'si',
                'deteccion_evento'        => $request->tec_deteccion_evento,
                'clasificacion'           => $request->tec_clasificacion,
                'desenlace'               => $request->tec_desenlace,
            ]);
        }

        if ($esFarmacovigilancia) {
            foreach ($request->medicamentos as $medicamento) {
                Medicamento::create([
                    'fk_evento'   => $evento->id_eventoAdverso,
                    'nombre'      => $medicamento['nombre'],
                    'descripcion' => $medicamento['descripcion'],
                ]);
            }
        }

        // Enviar correo de notificación
        $evento->load(['categoria', 'area', 'reportante', 'paciente', 'medicamentos']);
        // Tecnovigilancia → líder biomédico. Farmacovigilancia → químico farmacéutico.
        // Seguridad del Paciente (y cualquier otra categoría) → Calidad.
        $destinatario = match (true) {
            $esTecnovigilancia   => 'lider.biomedico@clinicacentraldeleje.com',
            $esFarmacovigilancia => 'qf@clinicacentraldeleje.com',
            default              => 'coordinacion.calidad@clinicacentraldeleje.com',
        };

        Mail::to($destinatario)
            ->send(new EventoReportado($evento));

        return redirect()->route('eventos.create')
            ->with('success', '¡Evento N° ' . $evento->id_eventoAdverso . ' reportado correctamente!');
    }

    // ── Lista de eventos (calidad) ──
    public function index(Request $request)
    {
        $jefes  = \App\Models\User::role('jefe')->get(['id', 'name']);
        $eventos = $this->aplicarBusqueda($this->filtrarPorRol(EventoAdverso::query()), $request)
            ->with(['categoria', 'area', 'reportante', 'paciente', 'tecnovigilancia', 'farmacovigilancia', 'medicamentos'])
            ->whereIn('estado', ['en_proceso'])
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        $categorias = Categoria::where('activo', 1)->get();
        $areas      = Area::where('activo', 1)->get(['id_area', 'nombre']);

        return Inertia::render('Eventos/Index', [
            'eventos'    => $eventos,
            'categorias' => $categorias,
            'jefes'      => $jefes,
            'areas'      => $areas,   // ← esta línea es la clave
            'filtros'    => $this->filtrosBusqueda($request),
        ]);
    }

    // ── Ver detalle de evento ──
    public function show(EventoAdverso $evento)
    {
        $this->autorizarEvento($evento);
        $evento->load(['categoria', 'area', 'reportante', 'paciente', 'usuario', 'archivos']);

        return Inertia::render('Eventos/Show', [
            'evento' => $evento,
        ]);
    }

    // ── Guardar análisis (calidad) ──
    public function guardarAnalisis(Request $request, EventoAdverso $evento)
    {
        $this->autorizarEvento($evento);

        $clasificacionesCierre = [
            'Evento adverso no prevenible',
            'Complicación',
            'Atención segura',
        ];

        $nuevoEstado = in_array($request->clasificacion, $clasificacionesCierre)
            ? 'cerrado'
            : 'analizado';


        $request->validate([
            'barreras_vulneradas'    => 'nullable|array',
            'barreras_descripcion'   => 'nullable|string',
            'acciones_inseguras'     => 'nullable|array',
            'acciones_descripcion'   => 'nullable|string',
            'factores_contributivos' => 'nullable|array',
            'factores_descripcion'   => 'nullable|string',
            'descripcion_analisis'   => 'nullable|string',
            'clasificacion'          => 'nullable|string|max:100',
            'relacionado_con'        => 'nullable|string|max:255',
            'categorizacion'         => 'nullable|string|max:100',
            'archivos.*'             => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'fk_jefe' => 'nullable|exists:users,id',
        ]);

        $evento->update([
            'barreras_vulneradas'    => $request->barreras_vulneradas,
            'barreras_descripcion'   => $request->barreras_descripcion,
            'acciones_inseguras'     => $request->acciones_inseguras,
            'acciones_descripcion'   => $request->acciones_descripcion,
            'factores_contributivos' => $request->factores_contributivos,
            'factores_descripcion'   => $request->factores_descripcion,
            'descripcion_analisis'   => $request->descripcion_analisis,
            'clasificacion'          => $request->clasificacion,
            'relacionado_con'        => $request->relacionado_con,
            'categorizacion'         => $request->categorizacion,
            'estado'                 => $nuevoEstado,
            'fk_usuario_calidad' => Auth::id(),
            'fk_jefe' => $request->fk_jefe,
            'fecha_analisis'         => now(),
            'fecha_cierre'           => $nuevoEstado === 'cerrado' ? now() : null,
        ]);
        // Guardar archivos
        if ($request->hasFile('archivos')) {
            foreach ($request->file('archivos') as $file) {
                $ruta = $file->store('eventos/calidad', 'public');
                Archivo::create([
                    'fk_evento'  => $evento->id_eventoAdverso,
                    'fk_usuario' => Auth::id(),
                    'tipo'       => 'calidad',
                    'nombre'     => $file->getClientOriginalName(),
                    'ruta'       => $ruta,
                    'extension'  => $file->getClientOriginalExtension(),
                ]);
            }
        }

        // Registrar revisión de análisis (siempre)
        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Análisis de Evento',
            'observacion' => 'Se realizó el análisis del evento N° ' . $evento->id_eventoAdverso .
                '. Clasificación: ' . $request->clasificacion .
                '. Categorización: ' . $request->categorizacion .
                '. Relacionado con: ' . $request->relacionado_con .
                '. Fecha: ' . now()->format('Y-m-d') . ' a las ' . now()->format('H:i'),
        ]);

        // Registrar revisión adicional si el evento se cerró automáticamente
        if ($nuevoEstado === 'cerrado') {
            Revision::create([
                'fk_evento'   => $evento->id_eventoAdverso,
                'fk_usuario'  => Auth::id(),
                'tipo'        => 'Cierre Automático',
                'observacion' => 'El evento N° ' . $evento->id_eventoAdverso . ' fue cerrado automáticamente por clasificación: ' . $request->clasificacion,
            ]);
        }
        // Avisar al jefe responsable del análisis
        $this->notificarAnalisis($evento);

        return redirect()->back()
            ->with('success', 'Análisis guardado correctamente.');
    }

    // ── Correo al jefe responsable: se realizó el análisis de su evento ──
    // Un fallo de correo no debe deshacer el análisis ya guardado.
    private function notificarAnalisis(EventoAdverso $evento): void
    {
        $evento->load(['categoria', 'area', 'jefe', 'tecnovigilancia']);

        if (!$evento->jefe?->email) {
            return;
        }

        try {
            Mail::to($evento->jefe->email)->send(new AnalisisRealizado($evento));
        } catch (\Throwable $e) {
            report($e);
        }
    }

    // ── Cerrar análisis ──
    public function cerrarAnalisis(EventoAdverso $evento)
    {
        $this->autorizarEvento($evento);
        $evento->update([
            'estado'       => 'procesado',
            'fecha_cierre' => now(),
        ]);

        return redirect()->back()
            ->with('success', 'Evento cerrado correctamente.');
    }

    // ── Cancelar evento ──
    public function cancelarEvento(Request $request, EventoAdverso $evento)
    {
        $this->autorizarEvento($evento);
        $request->validate([
            'observacion_cancelacion' => 'required|string',
            'fk_jefe'                 => 'nullable|exists:users,id',
        ]);

        $evento->update([
            'estado'                  => 'cancelado',
            'observacion_cancelacion' => $request->observacion_cancelacion,
            'fk_jefe'                 => $request->fk_jefe,
        ]);

        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Cancelación de Evento',
            'observacion' => 'El evento N° ' . $evento->id_eventoAdverso . ' fue cancelado. Motivo: ' . $request->observacion_cancelacion,
        ]);

        return redirect()->back()
            ->with('success', 'Evento cancelado correctamente.');
    }

    // ── Cambiar tipo de evento ──
    public function cambiarTipo(Request $request, EventoAdverso $evento)
    {
        $this->autorizarEvento($evento);
        $request->validate([
            'fk_categoria' => 'required|exists:categorias,id_categoria',
            'observacion'  => 'nullable|string',
        ]);

        if (in_array($evento->estado, ['cerrado', 'procesado'])) {
            throw ValidationException::withMessages([
                'fk_categoria' => 'No se puede cambiar el tipo de un evento cerrado o procesado.',
            ]);
        }

        $categoriaAnterior = $evento->categoria?->nombre;
        $categoriaNueva    = Categoria::find($request->fk_categoria);

        $evento->update([
            'fk_categoria'    => $request->fk_categoria,
            'observacion_tipo' => $request->observacion,
        ]);

        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Cambio de Tipo',
            'observacion' => 'Se cambió el tipo del evento N° ' . $evento->id_eventoAdverso .
                ' de "' . $categoriaAnterior . '" a "' . $categoriaNueva?->nombre . '"' .
                ($request->observacion ? '. Motivo: ' . $request->observacion : ''),
        ]);

        // ── Si pasa a Tecnovigilancia, se notifica al líder biomédico ──
        if ($categoriaNueva?->nombre === 'Tecnovigilancia' && $categoriaAnterior !== 'Tecnovigilancia') {
            try {
                $evento->load(['categoria', 'area', 'reportante', 'paciente']);
                Mail::to('lider.biomedico@clinicacentraldeleje.com')
                    ->send(new EventoRedirigidoTecnovigilancia($evento, $categoriaAnterior, $request->observacion));
            } catch (\Throwable $e) {
                // El cambio de tipo ya quedó guardado; un fallo de correo no debe revertirlo.
                report($e);
            }
        }

        return redirect()->back()
            ->with('success', 'Tipo de evento actualizado correctamente.');
    }

    // ── Cambiar area ──
    public function cambiarArea(Request $request, EventoAdverso $evento)
    {
        $this->autorizarEvento($evento);
        $request->validate([
            'fk_area'    => 'required|exists:areas,id_area',
            'observacion' => 'nullable|string',
        ]);

        $areAnterior = $evento->area?->nombre;

        $evento->update([
            'fk_area' => $request->fk_area,
        ]);

        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Cambio de Área',
            'observacion' => 'Se cambió el área del evento N° ' . $evento->id_eventoAdverso .
                ' de "' . $areAnterior . '" a "' . Area::find($request->fk_area)?->nombre . '"' .
                ($request->observacion ? '. Motivo: ' . $request->observacion : ''),
        ]);

        return redirect()->back()
            ->with('success', 'Área actualizada correctamente.');
    }


    // ── Eventos del jefe ──
    public function misEventos(Request $request)
    {
        $this->soloCalidadOJefe();
        $user = Auth::user();

        $eventos = $this->aplicarBusqueda(EventoAdverso::query(), $request)->with([
            'categoria',
            'area',
            'reportante',
            'paciente',
            'planMejora.jefe',
            'tecnovigilancia',
            'farmacovigilancia',
            'medicamentos',
            'archivos',
            'revisiones.usuario',
        ])
            ->whereIn('estado', ['analizado', 'en_mejora', 'radicado', 'cerrado', 'cancelado'])
            ->where(function ($q) use ($user) {
                $q->whereHas('area', fn($q) => $q->where('fk_jefe', $user->id))
                    ->orWhere('fk_jefe', $user->id);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        // Eventos próximos a vencer (plan con fecha ejecución en los próximos 7 días)
        $proximosVencer = EventoAdverso::with(['area', 'planMejora'])
            ->where('estado', 'en_mejora')
            ->where(function ($q) use ($user) {
                $q->whereHas('area', fn($q) => $q->where('fk_jefe', $user->id))
                    ->orWhere('fk_jefe', $user->id);
            })
            ->whereHas(
                'planMejora',
                fn($q) => $q
                    ->where('fecha_ejecucion', '<=', now()->addDays(7))
                    ->where('fecha_ejecucion', '>=', now())
                    ->where('estado', 'en_proceso')
            )
            ->get();

        // Eventos vencidos
        $vencidos = EventoAdverso::with(['area', 'planMejora'])
            ->where('estado', 'en_mejora')
            ->where(function ($q) use ($user) {
                $q->whereHas('area', fn($q) => $q->where('fk_jefe', $user->id))
                    ->orWhere('fk_jefe', $user->id);
            })
            ->whereHas(
                'planMejora',
                fn($q) => $q
                    ->where('fecha_ejecucion', '<', now())
                    ->where('estado', 'en_proceso')
            )
            ->get();

        return Inertia::render('Eventos/MisEventos', [
            'eventos'        => $eventos,
            'proximosVencer' => $proximosVencer,
            'vencidos'       => $vencidos,
            'filtros'        => $this->filtrosBusqueda($request),
        ]);
    }
    // ── Subir evidencia jefe ──
    public function subirEvidencia(Request $request, EventoAdverso $evento)
    {
        $this->soloCalidadOJefe();
        abort_if($evento->estado === 'analizado', 422, 'Aún no se ha creado el plan de mejora de este evento.');
        $request->validate([
            'archivos.*' => 'required|file|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        if ($request->hasFile('archivos')) {
            foreach ($request->file('archivos') as $file) {
                $ruta = $file->store('eventos/jefe', 'public');
                Archivo::create([
                    'fk_evento'  => $evento->id_eventoAdverso,
                    'fk_usuario' => Auth::id(),
                    'tipo'       => 'jefe',
                    'nombre'     => $file->getClientOriginalName(),
                    'ruta'       => $ruta,
                    'extension'  => $file->getClientOriginalExtension(),
                ]);
            }
        }

        // Cambiar estado del evento a radicado
        $evento->update(['estado' => 'radicado']);

        // Cambiar estado del plan de mejora a radicado
        if ($evento->planMejora) {
            $evento->planMejora->update(['estado' => 'radicado']);
        }

        // Registrar revisión
        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Evidencia Plan de Mejora',
            'observacion' => 'El jefe subió evidencia del plan de mejora del evento N° ' . $evento->id_eventoAdverso . ' el ' . now()->format('Y-m-d') . ' a las ' . now()->format('H:i'),
        ]);

        return redirect()->back()
            ->with('success', 'Evidencia subida correctamente.');
    }
    public function cancelados(Request $request)
    {
        $eventos = $this->aplicarBusqueda($this->filtrarPorRol(EventoAdverso::query()), $request)->with([
            'categoria',
            'area',
            'reportante',
            'paciente',
            'revisiones.usuario',
            'usuarioCalidad',
        ])
            ->where('estado', 'cancelado')
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Eventos/Cancelados', [
            'eventos' => $eventos,
            'filtros' => $this->filtrosBusqueda($request),
        ]);
    }

    public function reabrir(EventoAdverso $evento)
    {
        $evento->update(['estado' => 'en_proceso']);

        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Reapertura de Evento',
            'observacion' => 'Se reabrió el evento N° ' . $evento->id_eventoAdverso . ' el ' . now()->format('Y-m-d') . ' a las ' . now()->format('H:i'),
        ]);

        return redirect()->route('eventos.cancelados')
            ->with('success', 'Evento reabierto correctamente.');
    }


    public function exportar()
    {
        $eventos = $this->filtrarPorRol(EventoAdverso::query())
            ->with(['categoria', 'area', 'reportante', 'paciente'])
            ->whereIn('estado', ['en_proceso'])
            ->orderBy('created_at', 'desc')
            ->get();

        $datos = $eventos->map(fn($e) => [
            'N° Evento'          => $e->id_eventoAdverso,
            'Fecha Evento'       => $e->fecha_evento?->format('Y-m-d'),
            'Fecha Creación'     => $e->created_at?->format('Y-m-d H:i'),
            'Categoría'          => $e->categoria?->nombre,
            'Área'               => $e->area?->nombre,
            'Estado'             => $e->estado,
            'Doc Reportante'     => $e->reportante?->cedula,
            'Nombres Reportante' => $e->reportante?->nombres . ' ' . $e->reportante?->apellidos,
            'Cargo Reportante'   => $e->reportante?->cargo,
            'Empresa Reportante' => $e->reportante?->empresa,
            'Doc Paciente'       => $e->paciente?->cedula,
            'Nombres Paciente'   => $e->paciente?->nombres . ' ' . $e->paciente?->apellidos,
            'Edad Paciente'      => $e->paciente?->edad . ' ' . $e->paciente?->edad_unidad,
            'Entidad Paciente'   => $e->paciente?->entidad,
            'Descripción'        => $e->descripcion,
        ]);

        return response()->json($datos);
    }
}
