namespace ControleGastos.Api.Models;

public sealed class Pessoa
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Nome { get; private set; } = string.Empty;
    public int Idade { get; private set; }
    public ICollection<Transacao> Transacoes { get; private set; } = new List<Transacao>();

    private Pessoa()
    {
    }

    public Pessoa(string nome, int idade)
    {
        Nome = nome.Trim();
        Idade = idade;
    }
}

