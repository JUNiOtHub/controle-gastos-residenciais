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
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
            <Users size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold text-ink">Resumo por pessoa</h2>
            <p className="text-sm text-slate-500">Receitas, despesas e saldo acumulado.</p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
          {pessoas.length} {pessoas.length === 1 ? 'pessoa' : 'pessoas'}
        </span>
      </div>

      {erro && <p className="mx-6 mt-4 text-sm text-red-600" role="alert">{erro}</p>}

      <div className="overflow-x-auto">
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

