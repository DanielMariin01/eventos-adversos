<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // ── Eventos de Farmacovigilancia enviados al servicio farmacéutico externo (Hospitalarte) ──
    public function up(): void
    {
        Schema::table('eventos_adversos', function (Blueprint $table) {
            $table->boolean('enviado_hospitalarte')->default(false);
            $table->timestamp('fecha_envio_hospitalarte')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('eventos_adversos', function (Blueprint $table) {
            $table->dropColumn(['enviado_hospitalarte', 'fecha_envio_hospitalarte']);
        });
    }
};
