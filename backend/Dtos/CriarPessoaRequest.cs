using System.ComponentModel.DataAnnotations;

namespace ControleGastos.Api.Dtos;

public sealed record CriarPessoaRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [StringLength(120, MinimumLength = 2, ErrorMessage = "O nome deve ter entre 2 e 120 caracteres.")]
    string Nome,
    [Range(0, 130, ErrorMessage = "A idade deve estar entre 0 e 130 anos.")]
    int Idade);
