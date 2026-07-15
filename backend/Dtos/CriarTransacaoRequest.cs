using System.ComponentModel.DataAnnotations;
using ControleGastos.Api.Models;

namespace ControleGastos.Api.Dtos;

public sealed record CriarTransacaoRequest(
    [Required(ErrorMessage = "A descrição é obrigatória.")]
    [StringLength(200, MinimumLength = 2, ErrorMessage = "A descrição deve ter entre 2 e 200 caracteres.")]
    string Descricao,
    [Range(
        typeof(decimal),
        "0.01",
        "9999999999999999.99",
        ErrorMessage = "O valor deve ser maior que zero.",
        ParseLimitsInInvariantCulture = true)]
    decimal Valor,
    [EnumDataType(typeof(TipoTransacao), ErrorMessage = "O tipo da transação é inválido.")]
    TipoTransacao Tipo,
    [Required(ErrorMessage = "A pessoa é obrigatória.")]
    Guid PessoaId);
