import { useMemo, useState } from 'react'
import { Trash2, Users } from 'lucide-react'
import type { Pessoa, Transacao } from '../types'

type TabelaTotaisProps = {
  pessoas: Pessoa[]
  transacoes: Transacao[]
  onExcluir: (id: string) => Promise<void>
}

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function TabelaTotais({ pessoas, transacoes, onExcluir }: TabelaTotaisProps) {
  const [excluindoId, setExcluindoId] = useState<string | null>(null)
  const [erro, setErro] = useState('')

  const linhas = useMemo(() => pessoas.map((pessoa) => {
    const transacoesDaPessoa = transacoes.filter((transacao) => transacao.pessoaId === pessoa.id)
    const receitas = transacoesDaPessoa
      .filter((transacao) => transacao.tipo === 'Receita')
      .reduce((total, transacao) => total + transacao.valor, 0)
    const despesas = transacoesDaPessoa
      .filter((transacao) => transacao.tipo === 'Despesa')
      .reduce((total, transacao) => total + transacao.valor, 0)

    return { pessoa, receitas, despesas, saldo: receitas - despesas }
  }), [pessoas, transacoes])

  const totais = useMemo(() => linhas.reduce(
    (acumulado, linha) => ({
      receitas: acumulado.receitas + linha.receitas,
      despesas: acumulado.despesas + linha.despesas,
      saldo: acumulado.saldo + linha.saldo,
    }),
    { receitas: 0, despesas: 0, saldo: 0 },
  ), [linhas])

  async function excluir(pessoa: Pessoa) {
    const confirmado = window.confirm(
      `Excluir ${pessoa.nome}? Todas as transações vinculadas também serão removidas.`,
    )
    if (!confirmado) return

    try {
      setErro('')
      setExcluindoId(pessoa.id)
      await onExcluir(pessoa.id)
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível excluir a pessoa.')
    } finally {
      setExcluindoId(null)
    }
  }

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-col items-start gap-4 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <span className="shrink-0 rounded-xl bg-slate-100 p-2.5 text-slate-700">
            <Users size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold text-ink">Resumo por pessoa</h2>
            <p className="text-sm text-slate-500">Receitas, despesas e saldo acumulado.</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
          {pessoas.length} {pessoas.length === 1 ? 'pessoa' : 'pessoas'}
        </span>
      </div>

      {erro && <p className="mx-4 mt-4 text-sm text-red-600 sm:mx-6" role="alert">{erro}</p>}

      <div className="md:hidden">
        {linhas.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-slate-500">
            Nenhuma pessoa cadastrada. Use o formulÃ¡rio acima para comeÃ§ar.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {linhas.map(({ pessoa, receitas, despesas, saldo }) => (
              <article className="p-4 sm:p-5" key={pessoa.id}>
                <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-ink">{pessoa.nome}</h3>
                    <p className="text-sm text-slate-500">{pessoa.idade} anos</p>
                  </div>
                  <button
                    className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                    type="button"
                    onClick={() => void excluir(pessoa)}
                    disabled={excluindoId === pessoa.id}
                    aria-label={`Excluir ${pessoa.nome}`}
                    title={`Excluir ${pessoa.nome}`}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
                <dl className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-3 min-[380px]:gap-3">
                  <div className="rounded-xl bg-emerald-50 px-3 py-2.5 min-[380px]:px-2.5">
                    <dt className="text-xs font-medium text-emerald-700">Receitas</dt>
                    <dd className="mt-0.5 break-all text-sm font-semibold text-emerald-700">{moeda.format(receitas)}</dd>
                  </div>
                  <div className="rounded-xl bg-red-50 px-3 py-2.5 min-[380px]:px-2.5">
                    <dt className="text-xs font-medium text-red-600">Despesas</dt>
                    <dd className="mt-0.5 break-all text-sm font-semibold text-red-600">{moeda.format(despesas)}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-100 px-3 py-2.5 min-[380px]:px-2.5">
                    <dt className="text-xs font-medium text-slate-600">Saldo</dt>
                    <dd className={`mt-0.5 break-all text-sm font-semibold ${saldo < 0 ? 'text-red-700' : 'text-ink'}`}>
                      {moeda.format(saldo)}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}

        <dl className="grid grid-cols-1 gap-2 border-t-2 border-slate-200 bg-slate-50 p-4 min-[380px]:grid-cols-3 min-[380px]:gap-3 sm:p-5">
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Receitas totais</dt>
            <dd className="mt-1 break-all font-semibold text-emerald-700">{moeda.format(totais.receitas)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Despesas totais</dt>
            <dd className="mt-1 break-all font-semibold text-red-600">{moeda.format(totais.despesas)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Saldo total</dt>
            <dd className={`mt-1 break-all font-semibold ${totais.saldo < 0 ? 'text-red-700' : 'text-ink'}`}>
              {moeda.format(totais.saldo)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Pessoa</th>
              <th className="px-6 py-3.5 text-right font-semibold">Receitas</th>
              <th className="px-6 py-3.5 text-right font-semibold">Despesas</th>
              <th className="px-6 py-3.5 text-right font-semibold">Saldo</th>
              <th className="w-20 px-6 py-3.5"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {linhas.length === 0 ? (
              <tr>
                <td className="px-6 py-12 text-center text-sm text-slate-500" colSpan={5}>
                  Nenhuma pessoa cadastrada. Use o formulário acima para começar.
                </td>
              </tr>
            ) : linhas.map(({ pessoa, receitas, despesas, saldo }) => (
              <tr className="transition hover:bg-slate-50/70" key={pessoa.id}>
                <td className="px-6 py-4">
                  <p className="font-medium text-ink">{pessoa.nome}</p>
                  <p className="text-sm text-slate-500">{pessoa.idade} anos</p>
                </td>
                <td className="px-6 py-4 text-right font-medium text-emerald-700">{moeda.format(receitas)}</td>
                <td className="px-6 py-4 text-right font-medium text-red-600">{moeda.format(despesas)}</td>
                <td className={`px-6 py-4 text-right font-semibold ${saldo < 0 ? 'text-red-700' : 'text-ink'}`}>
                  {moeda.format(saldo)}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                    type="button"
                    onClick={() => void excluir(pessoa)}
                    disabled={excluindoId === pessoa.id}
                    aria-label={`Excluir ${pessoa.nome}`}
                    title={`Excluir ${pessoa.nome}`}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-ink">
            <tr>
              <td className="px-6 py-4">Total geral</td>
              <td className="px-6 py-4 text-right text-emerald-700">{moeda.format(totais.receitas)}</td>
              <td className="px-6 py-4 text-right text-red-600">{moeda.format(totais.despesas)}</td>
              <td className={`px-6 py-4 text-right ${totais.saldo < 0 ? 'text-red-700' : ''}`}>
                {moeda.format(totais.saldo)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
