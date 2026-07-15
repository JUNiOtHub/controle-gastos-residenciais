namespace ControleGastos.Api.Models;

public sealed class Transacao
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Descricao { get; private set; } = string.Empty;
    public decimal Valor { get; private set; }
    public TipoTransacao Tipo { get; private set; }
    public Guid PessoaId { get; private set; }
    public Pessoa Pessoa { get; private set; } = null!;

    private Transacao()
    {
    }

    public Transacao(string descricao, decimal valor, TipoTransacao tipo, Guid pessoaId)
    {
        Descricao = descricao.Trim();
        Valor = valor;
        Tipo = tipo;
        PessoaId = pessoaId;
    }
}

