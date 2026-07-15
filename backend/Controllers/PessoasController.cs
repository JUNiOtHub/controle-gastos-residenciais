using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

[ApiController]
[Route("api/pessoas")]
public sealed class PessoasController(AppDbContext dbContext) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<PessoaResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<PessoaResponse>>> Listar(CancellationToken cancellationToken)
    {
        var pessoas = await dbContext.Pessoas
            .AsNoTracking()
            .OrderBy(pessoa => pessoa.Nome)
            .Select(pessoa => new PessoaResponse(pessoa.Id, pessoa.Nome, pessoa.Idade))
            .ToListAsync(cancellationToken);

        return Ok(pessoas);
    }

    [HttpPost]
    [ProducesResponseType<PessoaResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PessoaResponse>> Criar(
        CriarPessoaRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Nome))
        {
            ModelState.AddModelError(nameof(request.Nome), "O nome é obrigatório.");
            return ValidationProblem(ModelState);
        }

        var pessoa = new Pessoa(request.Nome, request.Idade);
        dbContext.Pessoas.Add(pessoa);
        await dbContext.SaveChangesAsync(cancellationToken);

        var response = PessoaResponse.FromEntity(pessoa);
        return Created($"api/pessoas/{pessoa.Id}", response);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Excluir(Guid id, CancellationToken cancellationToken)
    {
        var pessoa = await dbContext.Pessoas.FindAsync([id], cancellationToken);
        if (pessoa is null)
        {
            return NotFound(new ProblemDetails
            {
                Title = "Pessoa não encontrada.",
                Detail = "Não foi possível localizar a pessoa informada.",
                Status = StatusCodes.Status404NotFound
            });
        }

        var transacoes = await dbContext.Transacoes
            .Where(transacao => transacao.PessoaId == id)
            .ToListAsync(cancellationToken);

        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        dbContext.Transacoes.RemoveRange(transacoes);
        dbContext.Pessoas.Remove(pessoa);
        await dbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return NoContent();
    }
}

