<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\BuscaEventos;
use App\Mail\EventoRedirigidoTecnovigilancia;
use App\Models\Categoria;
use App\Models\EventoAdverso;
use App\Models\Revision;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Menú Hospitalarte (usuarios externos): ven solo los eventos de Farmacovigilancia que CCE les envió,
// los analizan (mismo análisis de Farmacovigilancia) o los redirigen a Tecnovigilancia.
class HospitalarteController extends Controller
{
    use BuscaEventos;

    private const CATEGORIA = 'Farmacovigilancia';

    // ── Consulta base: eventos de Farmacovigilancia enviados a Hospitalarte y aún en proceso ──
    private function consulta()
    {
        return EventoAdverso::with(['categoria', 'area', 'reportante', 'paciente', 'medicamentos', 'farmacovigilancia'])
            ->whereHas('categoria', fn($q) => $q->where('nombre', self::CATEGORIA))
            ->where('enviado_hospitalarte', true)
            ->where('estado', 'en_proceso')
            ->orderBy('fecha_envio_hospitalarte', 'desc');
    }

    // ── Lista de eventos enviados a Hospitalarte ──
    public function index(Request $request)
    {
        return Inertia::render('Hospitalarte/Index', [
            'eventos' => $this->aplicarBusqueda($this->consulta(), $request)->paginate(10)->withQueryString(),
            'jefes'   => User::role('jefe')->get(['id', 'name']),
            'filtros' => $this->filtrosBusqueda($request),
        ]);
    }

    // ── Análisis: se reutiliza el análisis de Farmacovigilancia, solo sobre eventos enviados ──
    public function guardarAnalisis(Request $request, EventoAdverso $evento)
    {
        abort_unless($evento->enviado_hospitalarte, 403, 'Este evento no fue enviado a Hospitalarte.');

        return app(FarmacovigilanciaController::class)->guardarAnalisis($request, $evento);
    }

    // ── Redirigir a Tecnovigilancia: el evento sale de la bandeja de Hospitalarte y queda la revisión ──
    public function redirigirTecnovigilancia(Request $request, EventoAdverso $evento)
    {
        abort_unless($evento->enviado_hospitalarte, 403, 'Este evento no fue enviado a Hospitalarte.');
        $request->validate(['observacion' => 'nullable|string|max:1000']);

        $tecno = Categoria::where('nombre', 'Tecnovigilancia')->where('activo', 1)->first();
        if (!$tecno) {
            throw ValidationException::withMessages(['observacion' => 'La categoría Tecnovigilancia no está activa.']);
        }

        if ($evento->estado !== 'en_proceso') {
            throw ValidationException::withMessages(['observacion' => 'Solo se pueden redirigir eventos en proceso.']);
        }

        $categoriaAnterior = $evento->categoria?->nombre;

        $evento->update([
            'fk_categoria'         => $tecno->id_categoria,
            'enviado_hospitalarte' => false,
            'observacion_tipo'     => $request->observacion,
        ]);

        Revision::create([
            'fk_evento'   => $evento->id_eventoAdverso,
            'fk_usuario'  => Auth::id(),
            'tipo'        => 'Redirección desde Hospitalarte',
            'observacion' => 'Hospitalarte redirigió el evento N° ' . $evento->id_eventoAdverso .
                ' de "' . $categoriaAnterior . '" a "Tecnovigilancia"' .
                ($request->observacion ? '. Motivo: ' . $request->observacion : '') .
                '. Fecha: ' . now()->format('Y-m-d') . ' a las ' . now()->format('H:i'),
        ]);

        try {
            $evento->load(['categoria', 'area', 'reportante', 'paciente']);
            Mail::to('lider.biomedico@clinicacentraldeleje.com')
                ->send(new EventoRedirigidoTecnovigilancia($evento, $categoriaAnterior, $request->observacion));
        } catch (\Throwable $e) {
            report($e);
        }

        return redirect()->back()->with('success', 'Evento redirigido a Tecnovigilancia correctamente.');
    }

    // ── Exportar a Excel (el navegador genera el .xlsx) ──
    public function exportar()
    {
        $datos = $this->consulta()->get()->map(fn($e) => [
            'N° Evento'          => $e->id_eventoAdverso,
            'Fecha Evento'       => $e->fecha_evento?->format('Y-m-d'),
            'Fecha envío'        => $e->fecha_envio_hospitalarte?->format('Y-m-d H:i'),
            'Área'               => $e->area?->nombre,
            'Estado'             => $e->estado,
            'Doc Reportante'     => $e->reportante?->cedula,
            'Nombres Reportante' => trim($e->reportante?->nombres . ' ' . $e->reportante?->apellidos),
            'Doc Paciente'       => $e->paciente?->cedula,
            'Nombres Paciente'   => trim($e->paciente?->nombres . ' ' . $e->paciente?->apellidos),
            'Medicamentos'       => $e->medicamentos->map(fn($m) => $m->nombre . ' (' . $m->descripcion . ')')->implode(' | '),
            'Descripción'        => $e->descripcion,
        ]);

        return response()->json($datos);
    }
}
