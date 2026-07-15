using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

[ApiController]
[Route("api/transacoes")]
public sealed class TransacoesController(AppDbContext dbContext) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<TransacaoResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<TransacaoResponse>>> Listar(CancellationToken cancellationToken)
    {
        var transacoes = await dbContext.Transacoes
            .AsNoTracking()
            .OrderByDescending(transacao => transacao.Id)
            .Select(transacao => new TransacaoResponse(
                transacao.Id,
                transacao.Descricao,
                transacao.Valor,
                transacao.Tipo,
                transacao.PessoaId))
            .ToListAsync(cancellationToken);

        return Ok(transacoes);
    }

    [HttpPost]
    [ProducesResponseType<TransacaoResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TransacaoResponse>> Criar(
        CriarTransacaoRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Descricao))
        {
            ModelState.AddModelError(nameof(request.Descricao), "A descrição é obrigatória.");
            return ValidationProblem(ModelState);
        }

        var pessoa = await dbContext.Pessoas
            .AsNoTracking()
            .SingleOrDefaultAsync(pessoa => pessoa.Id == request.PessoaId, cancellationToken);

        if (pessoa is null)
        {
            return NotFound(new ProblemDetails
            {
                Title = "Pessoa não encontrada.",
                Detail = "A pessoa informada não está cadastrada.",
                Status = StatusCodes.Status404NotFound
            });
        }

        if (pessoa.Idade < 18 && request.Tipo == TipoTransacao.Receita)
        {
            ModelState.AddModelError(nameof(request.Tipo), "Menores de 18 anos podem registrar apenas despesas.");
            return ValidationProblem(ModelState);
        }

        var transacao = new Transacao(request.Descricao, request.Valor, request.Tipo, request.PessoaId);
        dbContext.Transacoes.Add(transacao);
        await dbContext.SaveChangesAsync(cancellationToken);

        var response = TransacaoResponse.FromEntity(transacao);
        return Created($"api/transacoes/{transacao.Id}", response);
    }
}
