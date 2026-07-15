import { useState, type FormEvent } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import type { NovaTransacao, Pessoa, TipoTransacao } from '../types'

type FormTransacaoProps = {
  pessoas: Pessoa[]
  onSubmit: (transacao: NovaTransacao) => Promise<void>
}

export function FormTransacao({ pessoas, onSubmit }: FormTransacaoProps) {
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [tipo, setTipo] = useState<TipoTransacao>('Despesa')
  const [pessoaId, setPessoaId] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const pessoaSelecionada = pessoas.find((pessoa) => pessoa.id === pessoaId)
  const receitaBloqueada = pessoaSelecionada !== undefined && pessoaSelecionada.idade < 18

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')

    const valorNumerico = Number(valor)
    if (!pessoaSelecionada || !descricao.trim() || !Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErro('Preencha todos os campos e informe um valor maior que zero.')
      return
    }

    if (pessoaSelecionada.idade < 18 && tipo === 'Receita') {
      setErro('Para menores de 18 anos, apenas despesas podem ser registradas.')
      return
    }

    try {
      setEnviando(true)
      await onSubmit({
        descricao: descricao.trim(),
        valor: valorNumerico,
        tipo,
        pessoaId: pessoaSelecionada.id,
      })
      setDescricao('')
      setValor('')
      setTipo('Despesa')
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível registrar a transação.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-6">
      <div className="mb-5 flex items-start gap-3 sm:mb-6 sm:items-center">
        <span className="shrink-0 rounded-xl bg-amber-100 p-2.5 text-amber-700">
          <ArrowLeftRight size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold text-ink">Nova transação</h2>
          <p className="text-sm text-slate-500">Registre uma receita ou despesa.</p>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Pessoa
          <select
            className="mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
            value={pessoaSelecionada ? pessoaId : ''}
            onChange={(event) => {
              const novaPessoa = pessoas.find((pessoa) => pessoa.id === event.target.value)
              setPessoaId(event.target.value)
              if (novaPessoa && novaPessoa.idade < 18 && tipo === 'Receita') {
                setTipo('Despesa')
                setErro('Para menores de 18 anos, apenas despesas podem ser registradas.')
                return
              }
              setErro('')
            }}
            disabled={pessoas.length === 0}
            required
          >
            <option value="">Selecione uma pessoa</option>
            {pessoas.map((pessoa) => (
              <option key={pessoa.id} value={pessoa.id}>
                {pessoa.nome} · {pessoa.idade} anos
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Descrição
          <input
            className="mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2.5 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            maxLength={200}
            placeholder="Ex.: Conta de energia"
            required
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <label className="block text-sm font-medium text-slate-700">
            Valor
            <input
              className="mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2.5 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
              type="number"
              value={valor}
              onChange={(event) => setValor(event.target.value)}
              min="0.01"
              step="0.01"
              placeholder="0,00"
              required
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Tipo
            <select
              className="mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
              value={tipo}
              onChange={(event) => setTipo(event.target.value as TipoTransacao)}
            >
              <option value="Despesa">Despesa</option>
              <option value="Receita" disabled={receitaBloqueada}>Receita</option>
            </select>
          </label>
        </div>

        {receitaBloqueada && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Pessoas menores de 18 anos podem registrar somente despesas.
          </p>
        )}
        {erro && <p className="text-sm text-red-600" role="alert">{erro}</p>}

        <button
          className="w-full rounded-xl bg-ink px-4 py-2.5 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={enviando || pessoas.length === 0}
        >
          {enviando ? 'Registrando...' : 'Registrar transação'}
        </button>
      </form>
    </section>
  )
}
