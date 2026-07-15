import type { NovaPessoa, NovaTransacao, Pessoa, Transacao } from '../types'

const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5080/api'

type ApiErrorPayload = {
  detail?: string
  title?: string
  errors?: Record<string, string[]>
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as ApiErrorPayload | null
    const validationMessage = payload?.errors
      ? Object.values(payload.errors).flat().at(0)
      : undefined

    throw new Error(validationMessage ?? payload?.detail ?? payload?.title ?? 'Não foi possível concluir a operação.')
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const api = {
  listarPessoas: () => request<Pessoa[]>('/pessoas'),
  criarPessoa: (pessoa: NovaPessoa) =>
    request<Pessoa>('/pessoas', {
      method: 'POST',
      body: JSON.stringify(pessoa),
    }),
  excluirPessoa: (id: string) => request<void>(`/pessoas/${id}`, { method: 'DELETE' }),
  listarTransacoes: () => request<Transacao[]>('/transacoes'),
  criarTransacao: (transacao: NovaTransacao) =>
    request<Transacao>('/transacoes', {
      method: 'POST',
      body: JSON.stringify(transacao),
    }),
}

