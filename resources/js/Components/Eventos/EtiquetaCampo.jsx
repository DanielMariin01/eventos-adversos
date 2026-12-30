/**
 * EtiquetaCampo
 * Texto de una etiqueta de formulario. Si termina en "*", muestra el asterisco
 * en rojo para indicar que el campo es obligatorio.
 */
export default function EtiquetaCampo({ texto }) {
    const obligatorio = /\s*\*\s*$/.test(texto);
    const limpio = texto.replace(/\s*\*\s*$/, '');

    return (
        <>
            {limpio}
            {obligatorio && <span className="text-red-500 font-bold" title="Campo obligatorio"> *</span>}
        </>
    );
}
