import { Tarea, CambiosTarea } from './tipos.js'; 
import { Estado } from './constantes.js'; 


//(pura) devuelve una nueva lista 
export const agregarTarea = (
  lista: Readonly<Tarea>[], 
  tarea: Readonly<Tarea>
): Readonly<Tarea>[] => {
  // uso spread (...) para crear un array nuevo (inmutabilidad)
  return [...lista, tarea];
};


 //(pura) devuelve una *nueva* lista 
export const actualizarTarea = (
  lista: Readonly<Tarea>[], 
  idParaActualizar: number, 
  cambios: CambiosTarea 
): Readonly<Tarea>[] => {
  
  return lista.map((tarea) => {
    if (tarea.id !== idParaActualizar) {
      return tarea; // esta tarea no es, la dejo igual
    }
    
    // esta es la que quiero cambiar. se devuelve una copia
    return Object.freeze({
      ...tarea, // copia lo viejo
      ...cambios, // sobreescribe con lo nuevo
    });
  });
};


//(pura) devuelve una nueva lista filtrada
export const listarTareas = (
    lista: Readonly<Tarea>[],
    filtro?: Estado
): Readonly<Tarea>[] => {
    if (!filtro) return lista;
    return lista.filter((t: Tarea) => t.estado === filtro);
};


 // (pura) devuelve una nueva lista filtrada
 
export const buscarTareas = (
    lista: Readonly<Tarea>[],
    termino: string
): Readonly<Tarea>[] => {
    if (!termino.trim()) return [];
    const terminoLower = termino.toLowerCase();
    return lista.filter((t: Tarea) => 
        t.titulo.toLowerCase().includes(terminoLower)
    );
};


  //(pura) busca una tarea
 
export const obtenerTareaPorId = (
    lista: Readonly<Tarea>[],
    id: number
): Readonly<Tarea> | undefined => {
    return lista.find((t: Tarea) => t.id === id);
};