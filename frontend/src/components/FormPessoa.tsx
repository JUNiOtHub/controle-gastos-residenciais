import { useState, type FormEvent } from 'react'
import { UserPlus } from 'lucide-react'
import type { NovaPessoa } from '../types'

type FormPessoaProps = {
  onSubmit: (pessoa: NovaPessoa) => Promise<void>
}

export function FormPessoa({ onSubmit }: FormPessoaProps) {
  const [nome, setNome] = useState('')
  const [idade, setIdade] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')

    const idadeNumerica = Number(idade)
    if (!nome.trim() || !Number.isInteger(idadeNumerica) || idadeNumerica < 0 || idadeNumerica > 130) {
      setErro('Informe um nome e uma idade válida entre 0 e 130 anos.')
      return
    }

    try {
      setEnviando(true)
      await onSubmit({ nome: nome.trim(), idade: idadeNumerica })
      setNome('')
      setIdade('')
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível cadastrar a pessoa.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-6">
      <div className="mb-5 flex items-start gap-3 sm:mb-6 sm:items-center">
        <span className="shrink-0 rounded-xl bg-brand-100 p-2.5 text-brand-700">
          <UserPlus size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold text-ink">Nova pessoa</h2>
          <p className="text-sm text-slate-500">Cadastre quem participa das contas.</p>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Nome
          <input
            className="mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2.5 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            maxLength={120}
            placeholder="Ex.: Ana Souza"
            autoComplete="name"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Idade
          <input
            className="mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2.5 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
            type="number"
            value={idade}
            onChange={(event) => setIdade(event.target.value)}
            min={0}
            max={130}
            placeholder="Ex.: 30"
            required
          />
        </label>

        {erro && <p className="text-sm text-red-600" role="alert">{erro}</p>}

        <button
          className="w-full rounded-xl bg-brand-600 px-4 py-2.5 font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={enviando}
        >
          {enviando ? 'Cadastrando...' : 'Cadastrar pessoa'}
        </button>
      </form>
    </section>
  )
}
