import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import type { EstadoAplicacion, Tarea, FormularioTarea, CambiosTarea } from './tipos.js';
import type { Estado } from './constantes.js'; 

// lógica pura
import { crearTareaPura } from './tarea.js'; 
import { 
    agregarTarea, 
    actualizarTarea, 
    listarTareas, 
    buscarTareas, 
    obtenerTareaPorId 
} from './listaTareas.js'; 

// lógica impura (ui)
import { 
    menuPrincipal, 
    menuVerMisTareas, 
    menuBuscarTarea, 
    menuAgregarTarea,
    menuDetallesTarea,
    menuEdicionTarea
} from './UI.js'; 

//  aca se guarda todo. el único estado global 
let estadoAplicacion: EstadoAplicacion = Object.freeze({
    tareas: [],
    nextId: 1,
});

/* esta es la única función que puede mutar el estado 
la idea es que todo lo demás sea puro, y solo esto cambie la variable global. */
const actualizarEstado = (nuevoEstado: EstadoAplicacion): void => {
    estadoAplicacion = Object.freeze(nuevoEstado);
};


const rl = readline.createInterface({ input, output });

// segun la IA esto se llama "handlers" (conectan la ui con la lógica) 

const manejarCrearTarea = async (props: FormularioTarea): Promise<void> => {
    const idActual = estadoAplicacion.nextId;
    const fechaActual = new Date();

    // se llama a la lógica pura
    const nuevaTarea = crearTareaPura({
        ...props,
        id: idActual,
        fechaCreacion: fechaActual,
        vencimiento: props.vencimiento, 
        dificultad: props.dificultad,
    });
    const nuevaLista = agregarTarea(estadoAplicacion.tareas, nuevaTarea);

    // llamo a la mutación
    actualizarEstado({
        tareas: nuevaLista,
        nextId: idActual + 1,
    });
    console.log("\n>> Tarea agregada exitosamente.");
    await iniciarMenuPrincipal(); 
};

const manejarActualizarTarea = async (id: number, cambios: CambiosTarea): Promise<void> => {
    const nuevaLista = actualizarTarea(estadoAplicacion.tareas, id, cambios);

    // muto el estado con la nueva lista
    actualizarEstado({
        ...estadoAplicacion,
        tareas: nuevaLista,
    });
    console.log("\n>> Tarea guardada exitosamente.");
};

// estos handlers solo leen el estado, no lo cambian
const manejarListarTareas = async (filtro?: Estado): Promise<Readonly<Tarea>[]> => {
    return listarTareas(estadoAplicacion.tareas, filtro);
};

const manejarBuscarTareas = async (termino: string): Promise<Readonly<Tarea>[]> => {
    return buscarTareas(estadoAplicacion.tareas, termino);
};

const manejarVerDetalle = async (id: number, menuAnterior: () => Promise<void>): Promise<void> => {
    const tarea = obtenerTareaPorId(estadoAplicacion.tareas, id);
    
    if (!tarea) {
        console.log(`\n>> Error: No se encontró la tarea con ID ${id}.`);
        await menuAnterior();
        return;
    }
    
    
    await menuDetallesTarea(
        rl, 
        tarea,
        () => iniciarMenuEdicion(tarea, () => manejarVerDetalle(id, menuAnterior)), 
        menuAnterior
    );
};




const iniciarMenuPrincipal = async (): Promise<void> => {
    await menuPrincipal(
        rl,
        iniciarMenuVerTareas,
        iniciarMenuBuscar,
        iniciarMenuAgregar,
        () => rl.close()
    );
};

const iniciarMenuVerTareas = async (): Promise<void> => {
    await menuVerMisTareas(
        rl,
        manejarListarTareas,
        manejarVerDetalle,
        iniciarMenuPrincipal
    );
};

const iniciarMenuBuscar = async (): Promise<void> => {
    await menuBuscarTarea(
        rl,
        manejarBuscarTareas,
        manejarVerDetalle,
        iniciarMenuPrincipal
    );
};

const iniciarMenuAgregar = async (): Promise<void> => {
    await menuAgregarTarea(
        rl,
        manejarCrearTarea
    );
};

const iniciarMenuEdicion = async (tarea: Readonly<Tarea>, onVolver: () => Promise<void>): Promise<void> => {
    await menuEdicionTarea(
        rl,
        tarea,
        manejarActualizarTarea, 
        onVolver
    );
}

iniciarMenuPrincipal();