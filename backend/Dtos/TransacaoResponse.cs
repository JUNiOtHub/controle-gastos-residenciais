using ControleGastos.Api.Models;

namespace ControleGastos.Api.Dtos;

public sealed record TransacaoResponse(
    Guid Id,
    string Descricao,
    decimal Valor,
    TipoTransacao Tipo,
    Guid PessoaId)
{
    public static TransacaoResponse FromEntity(Transacao transacao) =>
        new(transacao.Id, transacao.Descricao, transacao.Valor, transacao.Tipo, transacao.PessoaId);
}

