import { Component, OnInit } from '@angular/core';
import { HistoryService } from './services/history.service';

@Component({
  selector: 'app-history',
  standalone: false,
  template: `
    <div class="history-container">
      <h3>History</h3>
      <div class="history-list">
        <div class="history-card" *ngFor="let item of history">
          <div class="meta">
            <span class="badge">{{ item.type }}</span>
            <span class="badge">{{ item.action }}</span>
            <span class="date">{{ item.timestamp | date:'shortTime' }}</span>
          </div>
          <div class="details">
            <span *ngIf="item.action === 'conversion'">
              {{ item.request.fromValue }} {{ item.request.fromUnit }} = {{ item.result | unitFormat }} {{ item.request.toUnit }}
            </span>
            <span *ngIf="item.action === 'comparison'">
              {{ item.request.fromValue }} {{ item.request.fromUnit }} 
              <strong>{{ item.result | comparisonSymbol }}</strong>
              {{ item.request.toValue }} {{ item.request.toUnit }}
            </span>
            <span *ngIf="item.action === 'arithmetic'">
              {{ item.request.fromValue }} {{ item.request.fromUnit }} {{ item.request.operator }} {{ item.request.toValue }} {{ item.request.toUnit }} = {{ item.result | unitFormat }} {{ item.request.fromUnit }}
            </span>
          </div>
        </div>
        <div *ngIf="history.length === 0" class="empty">No recent calculations.</div>
      </div>
    </div>
  `,
  styles: [`
    .history-container { margin-top: 32px; }
    h3 { color: #e2e8f0; margin-bottom: 16px; font-weight: 500; }
    .history-list { display: flex; flex-direction: column; gap: 12px; max-height: 400px; overflow-y: auto; }
    .history-card { background: #1e293b; padding: 16px; border-radius: 8px; border-left: 4px solid #3b82f6; }
    .meta { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; }
    .badge { background: #334155; color: #f8fafc; padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; text-transform: uppercase; }
    .date { color: #64748b; font-size: 0.75rem; margin-left: auto; }
    .details { color: #cbd5e1; font-size: 1.1rem; }
    .empty { color: #64748b; font-style: italic; }
  `]
})
export class HistoryComponent implements OnInit {
  history: any[] = [];

  constructor(private historyService: HistoryService) {}

  ngOnInit() {
    this.refresh();
    // Simulate real-time updates since we use a local array
    setInterval(() => this.refresh(), 2000); 
  }

  refresh() {
    this.historyService.getHistory().subscribe(h => this.history = h);
  }
}
