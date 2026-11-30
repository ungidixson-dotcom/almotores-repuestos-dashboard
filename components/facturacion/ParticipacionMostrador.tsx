import { useMemo } from 'react'
import {
  META_PARTICIPACION_MOSTRADOR, participacionMostrador, type FilaCanalMes, type Participacion,
} from '@/lib/participacionMostrador'
import { fmtCOP, fmtPct } from '@/lib/formato'
import { EstadoPill } from './EstadoPill'
import { ESTADO_BG, ESTADO_TEXT } from './estilos'

const SEDES = ['Norte', 'Pasoancho', 'Sede 39']

interface Props {
  /** Filas del año de v_facturacion_general, de todos los canales. */
  filasAnio: FilaCanalMes[]
  meses: string[]
  /** Índice 0–11 del mes elegido. */
  mesIdx: number
  sede: string
}

/** Escala de las barras: al menos el doble de la meta, para que la línea del 10% quede a la vista. */
const enSede = (sede: string) => (f: FilaCanalMes) => sede === 'Todas' || f.sede === sede

const tope = (vals: number[]) => Math.max(META_PARTICIPACION_MOSTRADOR * 2, ...vals)

function Barra({ p, max }: { p: Participacion; max: number }) {
  return (
    <span className="relative block h-3">
      <span className="absolute inset-x-0 inset-y-1 rounded-sm bg-brand-border" />
      <span className={`absolute left-0 inset-y-0 rounded-[3px] ${ESTADO_BG[p.estado]}`}
        style={{ width: `${Math.min(100, (p.participacion / max) * 100)}%` }} />
      <span className="absolute -inset-y-1 w-0.5 bg-brand-text" style={{ left: `${(META_PARTICIPACION_MOSTRADOR / max) * 100}%` }} />
    </span>
  )
}

export function ParticipacionMostrador({ filasAnio, meses, mesIdx, sede }: Props) {
  const actual = useMemo(() => {
    const filtro = enSede(sede)
    return participacionMostrador(filasAnio.filter(f => f.mes === meses[mesIdx] && filtro(f)))
  }, [filasAnio, meses, mesIdx, sede])

  const porSede = useMemo(() => SEDES.map(s => ({
    sede: s,
    p: participacionMostrador(filasAnio.filter(f => f.mes === meses[mesIdx] && f.sede === s)),
  })), [filasAnio, meses, mesIdx])

  const max = tope([actual.participacion, ...porSede.map(s => s.p.participacion)])

  return (
    <section aria-labelledby="titulo-participacion" className="rounded-xl border border-brand-border bg-brand-surface p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="titulo-participacion" className="text-xs font-mono uppercase tracking-wider text-brand-subtle">
            Participación de Mostrador + Mayoristas en la facturación general — meta {META_PARTICIPACION_MOSTRADOR}%
          </h2>
          <div className="mt-1 flex items-baseline gap-3">
            <span className={`text-4xl font-bold font-title ${ESTADO_TEXT[actual.estado]}`}>{fmtPct(actual.participacion)}</span>
            <EstadoPill estado={actual.estado}>{fmtPct(actual.cumplimiento)} de la meta</EstadoPill>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-x-6 gap-y-1 text-right">
          <dt className="text-xs text-brand-subtle">Mostrador + Mayoristas</dt>
          <dt className="text-xs text-brand-subtle">Meta ({META_PARTICIPACION_MOSTRADOR}%)</dt>
          <dt className="text-xs text-brand-subtle">Faltan</dt>
          <dd className="font-mono text-sm text-brand-text">{fmtCOP(actual.mostrador)}</dd>
          <dd className="font-mono text-sm text-brand-text">{fmtCOP(actual.meta)}</dd>
          <dd className={`font-mono text-sm ${actual.faltante > 0 ? 'text-estado-riesgo' : 'text-estado-ok'}`}>{actual.faltante > 0 ? fmtCOP(actual.faltante) : 'Meta cumplida'}</dd>
        </dl>
      </div>

      <div>
        <Barra p={actual} max={max} />
        <p className="mt-2 text-xs text-brand-subtle">
          {fmtCOP(actual.mostrador)} de {fmtCOP(actual.general)} facturados por todos los canales
          {sede !== 'Todas' ? ` de ${sede} (sin Colisión, que no tiene sede)` : ''}. La línea blanca es el {META_PARTICIPACION_MOSTRADOR}%.
        </p>
      </div>

      <div className="max-w-2xl">
        {sede === 'Todas' && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-brand-subtle">Por sede (sobre la facturación de cada sede)</h3>
            {porSede.map(({ sede: s, p }) => (
              <div key={s} className="grid grid-cols-[80px_minmax(0,1fr)_56px_110px] items-center gap-3 text-xs">
                <span className="font-semibold text-brand-text">{s}</span>
                <Barra p={p} max={max} />
                <span className={`text-right font-mono font-semibold ${ESTADO_TEXT[p.estado]}`}>{fmtPct(p.participacion)}</span>
                <span className="text-right font-mono text-brand-subtle">{fmtCOP(p.mostrador)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
