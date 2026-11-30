// Seguimiento de Mostrador contra su meta de participación.
// Regla de negocio: Mostrador debe vender el 10% de la facturación general de repuestos y accesorios
// (lo facturado en el mes por todos los canales: Taller, Colisión, Accesorios, Mostrador, Mayoristas y Subastas).
// Solo para esta medición, Mayoristas cuenta como Mostrador: se mide Mostrador + Mayoristas.
// Es un indicador adicional: el presupuesto de Mostrador se sigue midiendo aparte.

import { estadoDe, type Estado } from './semaforo'

export const META_PARTICIPACION_MOSTRADOR = 10 // % de la facturación general

/** Canales que suman como "Mostrador" en esta medición. */
export const CANALES_MOSTRADOR_PARTICIPACION = ['Mostrador', 'Mayoristas']

/** Fila de v_facturacion_general con las columnas que usa este cálculo. */
export interface FilaCanalMes {
  canal: string
  sede:  string
  mes:   string
  neto:  number
}

export interface Participacion {
  /** Facturación general: todos los canales. */
  general:       number
  /** Mostrador + Mayoristas. */
  mostrador:     number
  /** (Mostrador + Mayoristas) / facturación general, en %. */
  participacion: number
  /** 10% de la facturación general, en pesos. */
  meta:          number
  /** Lo que le falta a Mostrador para llegar a la meta (0 si ya llegó). */
  faltante:      number
  /** Participación / meta, en %: 100% = llegó al 10%. */
  cumplimiento:  number
  estado:        Estado
}

/**
 * Participación de Mostrador en un conjunto de filas ya filtradas por mes (y por sede, si aplica).
 * Con una sede elegida, Colisión no entra en la base porque no tiene sede.
 */
export function participacionMostrador(filas: FilaCanalMes[]): Participacion {
  const general   = filas.reduce((s, f) => s + Number(f.neto), 0)
  const mostrador = filas.filter(f => CANALES_MOSTRADOR_PARTICIPACION.includes(f.canal)).reduce((s, f) => s + Number(f.neto), 0)
  const participacion = general > 0 ? (mostrador / general) * 100 : 0
  const meta = general > 0 ? general * (META_PARTICIPACION_MOSTRADOR / 100) : 0
  const cumplimiento = (participacion / META_PARTICIPACION_MOSTRADOR) * 100
  return {
    general, mostrador, participacion, meta,
    faltante: Math.max(0, meta - mostrador),
    cumplimiento,
    estado: estadoDe(cumplimiento),
  }
}
