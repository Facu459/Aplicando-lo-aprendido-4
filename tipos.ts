import { Estado, Dificultad } from './constantes.js'; 

// la forma de la tarea (son solo datos)
// todo readonly para inmutabilidad
export interface Tarea {
    readonly id: number;
    readonly titulo: string;
    readonly descripcion: string;
    readonly estado: Estado;
    readonly fechaCreacion: Date;
    readonly vencimiento: Date | undefined;
    readonly dificultad: Dificultad;
}

// la función pura para crear una tarea
export interface CrearTareaProps {
    readonly id: number;
    readonly titulo: string;
    readonly descripcion: string;
    readonly vencimiento: Date | undefined;
    readonly dificultad: Dificultad;
    readonly fechaCreacion: Date;
}

// impuro, no tiene id ni fecha
export interface FormularioTarea {
    readonly titulo: string;
    readonly descripcion: string;
    readonly vencimiento: Date | undefined;
    readonly dificultad: Dificultad;
}

// la forma del estado global de la app
export interface EstadoAplicacion {
    readonly tareas: Readonly<Tarea>[];
    readonly nextId: number;
}

// para la función de actualizar, solo se pasa lo que cambió
export type CambiosTarea = {
    titulo?: string;
    descripcion?: string;
    estado?: Estado;
    vencimiento?: Date | undefined;
    dificultad?: Dificultad;
}