import { ESTADOS, DIFICULTADES } from './constantes.js'; 
import { Tarea, CrearTareaProps } from './tipos.js'; 

/*
  (pura) esto crea la tarea.
 es pura porque le paso todo (hasta el id y la fecha).
 */
export const crearTareaPura = (props: CrearTareaProps): Readonly<Tarea> => {
    
    if (!props.id || !props.titulo || !props.fechaCreacion) {
        throw new Error('ID, Título y Fecha de Creación son obligatorios.');
    }
    
    if (props.titulo.length > 100) {
        throw new Error('El título no puede exceder los 100 caracteres.');
    }
    
    const descripcion = props.descripcion || '';
    
    if (descripcion.length > 500) {
        throw new Error('La descripción no puede exceder los 500 caracteres.');
    }

    const nuevaTarea: Tarea = {
        id: props.id,
        titulo: props.titulo,
        descripcion: descripcion,
        estado: ESTADOS.PENDIENTE, 
        fechaCreacion: props.fechaCreacion,
        vencimiento: props.vencimiento,
        dificultad: props.dificultad || DIFICULTADES.FACIL, 
    };
    
    // se congela para aplicar inmutabilidad
    return Object.freeze(nuevaTarea);
};