import { useEffect, useState } from 'react'
import { WalletCards } from 'lucide-react'
import { FormPessoa } from './components/FormPessoa'
import { FormTransacao } from './components/FormTransacao'
import { TabelaTotais } from './components/TabelaTotais'
import { api } from './services/api'
import type { NovaPessoa, NovaTransacao, Pessoa, Transacao } from './types'

export default function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([])
  const [transacoes, setTransacoes] = useState<Transacao[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregarDados() {
      try {
        const [pessoasCadastradas, transacoesCadastradas] = await Promise.all([
          api.listarPessoas(),
          api.listarTransacoes(),
        ])
        setPessoas(pessoasCadastradas)
        setTransacoes(transacoesCadastradas)
      } catch (error) {
        setErro(error instanceof Error ? error.message : 'Não foi possível carregar os dados.')
      } finally {
        setCarregando(false)
      }
    }

    void carregarDados()
  }, [])

  async function cadastrarPessoa(novaPessoa: NovaPessoa) {
    const pessoa = await api.criarPessoa(novaPessoa)
    setPessoas((atuais) => [...atuais, pessoa].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
  }

  async function cadastrarTransacao(novaTransacao: NovaTransacao) {
    const transacao = await api.criarTransacao(novaTransacao)
    setTransacoes((atuais) => [transacao, ...atuais])
  }

  async function excluirPessoa(id: string) {
    await api.excluirPessoa(id)
    setPessoas((atuais) => atuais.filter((pessoa) => pessoa.id !== id))
    setTransacoes((atuais) => atuais.filter((transacao) => transacao.pessoaId !== id))
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-canvas text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1600px] items-center gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 2xl:px-10">
          <span className="shrink-0 rounded-xl bg-brand-600 p-2.5 text-white">
            <WalletCards size={24} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Controle de Gastos</h1>
            <p className="text-sm text-slate-500">Organize as finanças da sua casa.</p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8 2xl:px-10 2xl:py-10">
        {erro && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {erro} Verifique se a API está em execução e tente recarregar a página.
          </div>
        )}

        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2 lg:gap-6">
          <FormPessoa onSubmit={cadastrarPessoa} />
          <FormTransacao pessoas={pessoas} onSubmit={cadastrarTransacao} />
        </div>

        {carregando ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center text-slate-500 shadow-card sm:px-6">
            Carregando dados...
          </div>
        ) : (
          <TabelaTotais pessoas={pessoas} transacoes={transacoes} onExcluir={excluirPessoa} />
        )}
      </main>
    </div>
  )
}
