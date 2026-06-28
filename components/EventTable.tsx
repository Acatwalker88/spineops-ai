import { formatDistanceToNowStrict } from 'date-fns';
import type { MovementEvent } from '@/lib/types';

export function EventTable({ events }: { events: MovementEvent[] }) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th>Asset</th>
            <th>Movement</th>
            <th>Duration</th>
            <th>Status</th>
            <th>Observed</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td className="font-bold text-slate-950">{event.asset_code ?? 'Unknown asset'}</td>
              <td>{event.from_zone} → {event.to_zone}</td>
              <td>{event.duration_min} min</td>
              <td>
                <span className={`badge ${event.status === 'completed' ? 'status-low' : event.status === 'delayed' ? 'status-medium' : 'status-high'}`}>{event.status}</span>
              </td>
              <td>{formatDistanceToNowStrict(new Date(event.occurred_at), { addSuffix: true })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
