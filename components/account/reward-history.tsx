import Link from 'next/link';
import { SuburbioApiClient } from '@/lib/api/client';
import { safeError } from '@/lib/api/errors';
import { ErrorState } from '@/components/admin/states';

const kind = { vip: 'VIP adquirido na cidade', reward: 'Recompensa entregue', withdraw: 'Retirada do baú' };
const destination = { inventory: 'Inventário', stash: 'Baú de recompensas', bank: 'Banco' };
const rarities: Record<string,string> = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário' };

export async function RewardHistoryList({ discordId, playerId, page }: {
  discordId: string; playerId?: string; page: number;
}) {
  try {
    const { data } = await new SuburbioApiClient().rewardHistory(discordId, page, playerId);
    return (
      <section aria-label="Histórico de recompensas na cidade">
        <h2>{playerId ? 'Recompensas na cidade · recentes' : 'Histórico de recompensas'}</h2>
        <p className="admin-note">VIP adquirido na cidade, prêmios entregues e retiradas do baú. Datas em horário de Brasília.</p>
        {data.items.length === 0 && <p className="admin-empty">Nenhum registro da cidade nesta página.</p>}
        <ol className="admin-timeline">
          {data.items.map(item => (
            <li key={item.id}>
              <time dateTime={item.at}>{new Date(item.at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</time>
              {' · '}<strong>{kind[item.kind]}</strong>{' · '}{item.label}
              {item.amount && ` · ${item.amount}`}
              {item.duration && ` · ${item.duration}`}
              {item.rarity && rarities[item.rarity] && ` · ${rarities[item.rarity]}`}
              {item.destination && ` · ${destination[item.destination]}`}
              {` · Personagem ${item.citizenId}`}
            </li>
          ))}
        </ol>
        {!playerId && <div className="admin-pagination">
          {page > 1 && <Link href={`?tab=historico&page=${page - 1}`}>← Anterior</Link>}
          <span>Página {page}</span>
          {data.hasMore && <Link href={`?tab=historico&page=${page + 1}`}>Próxima →</Link>}
        </div>}
      </section>
    );
  } catch (error) {
    const safe = safeError(error).body.error;
    return <section aria-label="Histórico de recompensas na cidade"><h2>Histórico de recompensas</h2><ErrorState message={safe.message} reference={safe.reference} /></section>;
  }
}
