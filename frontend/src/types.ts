export type Pessoa = {
  id: string
  nome: string
  idade: number
}

export type TipoTransacao = 'Despesa' | 'Receita'

export type Transacao = {
  id: string
  descricao: string
  valor: number
  tipo: TipoTransacao
  pessoaId: string
}

export type NovaPessoa = Pick<Pessoa, 'nome' | 'idade'>

export type NovaTransacao = Pick<Transacao, 'descricao' | 'valor' | 'tipo' | 'pessoaId'>

