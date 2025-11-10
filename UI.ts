import type { Interface as ReadlineInterface } from 'readline/promises';
import { Tarea, FormularioTarea, CambiosTarea } from './tipos.js'; 
import { 
    ESTADO_MAP, 
    DIFICULTAD_MAP, 
    DIFICULTAD_EMOJI, 
    Estado, 
    Dificultad 
} from './constantes.js'; 

export const formatoResumen = (t: Tarea): string => {
    return `[${t.id}] - ${t.titulo} (${t.estado})`;
};

export const formatoDetalle = (t: Tarea): void => {
    console.log("-----------------------------------------");
    console.log(`Detalles de la Tarea #${t.id}`);
    console.log("-----------------------------------------");
    console.log(`Título: ${t.titulo}`);
    console.log(`Descripción: ${t.descripcion || '(Sin descripción)'}`);
    console.log(`Estado: ${t.estado}`);
    console.log(`Dificultad: ${DIFICULTAD_EMOJI[t.dificultad]}`);
    console.log(`Fecha de Creación: ${t.fechaCreacion.toLocaleString()}`);
    console.log(`Fecha de Vencimiento: ${t.vencimiento?.toLocaleDateString() || '(Sin vencimiento)'}`);
    console.log("-----------------------------------------");
};

// el menú principal recibe funciones como parámetros
export async function menuPrincipal(
    rl: ReadlineInterface,
    onVerMisTareas: () => Promise<void>,
    onBuscarTarea: () => Promise<void>,
    onAgregarTarea: () => Promise<void>,
    onSalir: () => void
): Promise<void> {
    console.log("\n====== GESTOR DE TAREAS ======");
    console.log("1. Ver mis tareas");
    console.log("2. Buscar una tarea");
    console.log("3. Agregar una tarea");
    console.log("0. Salir");
    console.log("==============================");

    const opcion = await rl.question("Seleccione una opción: ");

    switch (opcion) {
        case '1': await onVerMisTareas(); break;
        case '2': await onBuscarTarea(); break;
        case '3': await onAgregarTarea(); break;
        case '0': onSalir(); break;
        default:
            console.log("Opción no válida. Inténtelo de nuevo.");
            // recursividad para que vuelva a mostrar el menú
            await menuPrincipal(rl, onVerMisTareas, onBuscarTarea, onAgregarTarea, onSalir);
            break;
    }
}

// función reutilizada para mostrar listas (filtradas o no)
async function mostrarListadoTareas(
    rl: ReadlineInterface,
    tareas: Readonly<Tarea>[],
    menuAnterior: () => Promise<void>,
    onVerDetalle: (id: number, menuAnterior: () => Promise<void>) => Promise<void>
): Promise<void> {
    if (tareas.length === 0) {
        console.log("\n>> No hay tareas para mostrar en esta vista.");
    } else {
        console.log("\n--- Listado de Tareas ---");
        tareas.forEach(t => console.log(formatoResumen(t)));
        console.log("-------------------------");
    }

    const idStr = await rl.question("Ingrese el ID de la tarea para ver detalles, o '0' para volver: ");
    const id = parseInt(idStr, 10);

    if (id > 0) {
        if (tareas.some((t: Tarea) => t.id === id)) {
            await onVerDetalle(id, () => mostrarListadoTareas(rl, tareas, menuAnterior, onVerDetalle));
        } else {
            console.log("ID inválido o no pertenece a la lista actual. Inténtelo de nuevo.");
            await mostrarListadoTareas(rl, tareas, menuAnterior, onVerDetalle);
        }
    } else if (idStr === '0') {
        await menuAnterior();
    } else {
        console.log("Opción no válida.");
        await mostrarListadoTareas(rl, tareas, menuAnterior, onVerDetalle);
    }
}

export async function menuDetallesTarea(
    rl: ReadlineInterface, 
    tarea: Readonly<Tarea>,
    onEditar: () => Promise<void>,
    onVolver: () => Promise<void>
): Promise<void> {
    console.log("\n");
    formatoDetalle(tarea);

    const opcion = await rl.question("Presione 'E' para editar, o cualquier otra tecla para volver: ");
    if (opcion.toLowerCase() === 'e') {
        await onEditar();
    } else {
        await onVolver();
    }
}

export async function menuEdicionTarea(
    rl: ReadlineInterface,
    tarea: Readonly<Tarea>,
    onGuardar: (id: number, cambios: CambiosTarea) => Promise<void>, 
    onVolver: () => Promise<void>
): Promise<void> {
    console.log("\n--- Editando Tarea ---");
    console.log("(Deje en blanco para no modificar el valor actual)");

    const cambios: CambiosTarea = {}; 

    const nuevoTitulo = await rl.question(`Título (actual: ${tarea.titulo}): `);
    if (nuevoTitulo) {
        cambios.titulo = nuevoTitulo; 
    }

    const nuevaDesc = await rl.question(`Descripción (actual: ${tarea.descripcion}): `);
    if (nuevaDesc === ' ') { 
        cambios.descripcion = ''; 
    } else if (nuevaDesc) {
        cambios.descripcion = nuevaDesc; 
    }

    console.log("Seleccione el nuevo estado:");
    console.log("1. Pendiente, 2. En curso, 3. Terminada, 4. Cancelada");
    const estadoStr = await rl.question(`Estado (actual: ${tarea.estado}): `);
    const nuevoEstadoKey = parseInt(estadoStr, 10);
    if (ESTADO_MAP[nuevoEstadoKey]) {
        cambios.estado = ESTADO_MAP[nuevoEstadoKey]; 
    }

    console.log("Seleccione la nueva dificultad:");
    console.log("1. Fácil, 2. Medio, 3. Difícil");
    const difStr = await rl.question(`Dificultad (actual: ${tarea.dificultad}): `);
    const nuevaDificultadKey = parseInt(difStr, 10);
    if (DIFICULTAD_MAP[nuevaDificultadKey]) {
        cambios.dificultad = DIFICULTAD_MAP[nuevaDificultadKey]; 
    }

    const vencStr = await rl.question(`Fecha Vencimiento (actual: ${tarea.vencimiento?.toLocaleDateString() || 'N/A'}, formato AAAA-MM-DD): `);
    if (vencStr === ' ') { 
        cambios.vencimiento = undefined; 
    } else if (vencStr) {
        const newDate = new Date(vencStr);
        if (!isNaN(newDate.getTime())) {
            cambios.vencimiento = newDate; 
        } else {
            console.log("Formato de fecha inválido. No se actualizó el vencimiento.");
        }
    }

    await onGuardar(tarea.id, cambios);
    await onVolver();
}

export async function menuVerMisTareas(
    rl: ReadlineInterface,
    onListar: (filtro?: Estado) => Promise<Readonly<Tarea>[]>,
    onVerDetalle: (id: number, menuAnterior: () => Promise<void>) => Promise<void>,
    onVolver: () => Promise<void>
): Promise<void> {
    console.log("\n--- Ver Mis Tareas ---");
    console.log("1. Listar todas las tareas");
    console.log("2. Listar tareas pendientes");
    console.log("3. Listar tareas en curso");
    console.log("4. Listar tareas terminadas");
    console.log("0. Volver al menú principal");

    const opcion = await rl.question("Seleccione una opción: ");
    let filtro: Estado | undefined;

    switch (opcion) {
        case '1': filtro = undefined; break;
        case '2': filtro = 'pendiente'; break;
        case '3': filtro = 'en curso'; break;
        case '4': filtro = 'terminada'; break;
        case '0': await onVolver(); return;
        default: console.log("Opción no válida."); await menuVerMisTareas(rl, onListar, onVerDetalle, onVolver); return;
    }
    
    const tareas = await onListar(filtro);
    
    await mostrarListadoTareas(
        rl, 
        tareas, 
        () => menuVerMisTareas(rl, onListar, onVerDetalle, onVolver), // para volver a este mismo menú
        onVerDetalle
    );
}

export async function menuBuscarTarea(
    rl: ReadlineInterface,
    onBuscar: (termino: string) => Promise<Readonly<Tarea>[]>,
    onVerDetalle: (id: number, menuAnterior: () => Promise<void>) => Promise<void>,
    onVolver: () => Promise<void>
): Promise<void> {
    console.log("\n--- Buscar Tarea ---");
    const termino = await rl.question("Ingrese el término de búsqueda para el título: ");
    
    const resultados = await onBuscar(termino);

    if (resultados.length > 0) {
        console.log(`\n>> Se encontraron ${resultados.length} tareas:`);
        await mostrarListadoTareas(rl, resultados, onVolver, onVerDetalle);
    } else {
        console.log("\n>> No se encontraron tareas con ese título.");
        await onVolver();
    }
}

export async function menuAgregarTarea(
    rl: ReadlineInterface,
    onAgregar: (props: FormularioTarea) => Promise<void>
): Promise<void> {
    console.log("\n--- Agregar Nueva Tarea ---");
    
    let titulo = '';
    while (!titulo) {
        titulo = await rl.question("Título: ");
        if (!titulo) console.log("El título es obligatorio.");
    }

    const descripcion = await rl.question("Descripción (opcional): ");
    
    let dificultad: Dificultad = 'fácil'; 
    let dificultadSeleccionada = false;
    while (!dificultadSeleccionada) {
        console.log("Dificultad: 1. Fácil, 2. Medio, 3. Difícil");
        const difStr = await rl.question("Seleccione una opción (por defecto será Fácil): ");
        if (difStr === '') {
            dificultadSeleccionada = true; 
        }
        else {
            const difKey = parseInt(difStr, 10);
            if (DIFICULTAD_MAP[difKey]) {
                dificultad = DIFICULTAD_MAP[difKey];
                dificultadSeleccionada = true;
            } else console.log("Opción de dificultad no válida.");
        }
    }

    let vencimiento: Date | undefined;
    const vencStr = await rl.question("Fecha de Vencimiento (opcional, formato AAAA-MM-DD): ");
    if (vencStr) {
        const newDate = new Date(vencStr);
        if (!isNaN(newDate.getTime())) vencimiento = newDate;
        else console.log("Formato de fecha inválido. La tarea se guardará sin vencimiento.");
    }

    await onAgregar({ titulo, descripcion, vencimiento, dificultad });
}