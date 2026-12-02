<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // ── La clasificación ahora se registra en el análisis, no al reportar ──
    public function up(): void
    {
        Schema::table('tecnovigilancias', function (Blueprint $table) {
            $table->enum('clasificacion', [
                'Evento adverso no serio',
                'Evento adverso serio',
                'Incidente adverso no serio',
                'Incidente adverso serio',
            ])->nullable()->change();
        });
    }

    // No se revierte a NOT NULL: fallaría con las filas que aún no tienen clasificación.
    public function down(): void
    {
        //
    }
};
