using ControleGastos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Pessoa> Pessoas => Set<Pessoa>();
    public DbSet<Transacao> Transacoes => Set<Transacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Pessoa>(entity =>
        {
            entity.ToTable("Pessoas");
            entity.HasKey(pessoa => pessoa.Id);
            entity.Property(pessoa => pessoa.Nome).HasMaxLength(120).IsRequired();
            entity.Property(pessoa => pessoa.Idade).IsRequired();
        });

        modelBuilder.Entity<Transacao>(entity =>
        {
            entity.ToTable("Transacoes");
            entity.HasKey(transacao => transacao.Id);
            entity.Property(transacao => transacao.Descricao).HasMaxLength(200).IsRequired();
            entity.Property(transacao => transacao.Valor).HasPrecision(18, 2).IsRequired();
            entity.Property(transacao => transacao.Tipo).HasConversion<string>().HasMaxLength(10).IsRequired();
            entity.HasIndex(transacao => transacao.PessoaId);
            entity
                .HasOne(transacao => transacao.Pessoa)
                .WithMany(pessoa => pessoa.Transacoes)
                .HasForeignKey(transacao => transacao.PessoaId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}

