import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dynamic-table-tree',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-tree">
      <div class="tree-node" [class.expanded]="isExpanded" (click)="toggleExpand()">
        <span class="node-icon">{{ isExpanded ? '▼' : '▶' }}</span>
        <span class="node-label">📊 SQL Server</span>
      </div>

      <div *ngIf="isExpanded" class="tree-children">
        <div class="tree-node level-2" [class.expanded]="isDatabaseExpanded" (click)="toggleDatabase()">
          <span class="node-icon">{{ isDatabaseExpanded ? '▼' : '▶' }}</span>
          <span class="node-label">🗄️ Databases</span>
        </div>

        <div *ngIf="isDatabaseExpanded" class="tree-children">
          <div class="tree-node level-3" [class.expanded]="isTablesExpanded" (click)="toggleTables()">
            <span class="node-icon">{{ isTablesExpanded ? '▼' : '▶' }}</span>
            <span class="node-label">📁 Tablas</span>
            <span *ngIf="tables.length > 0" class="node-count">({{ tables.length }})</span>
          </div>

          <div *ngIf="isTablesExpanded" class="tree-children">
            <div *ngFor="let table of tables"
                 class="tree-node level-4 table-item"
                 [class.selected]="selectedTable === table"
                 (click)="selectTable(table, $event)">
              <span class="node-icon">📋</span>
              <span class="node-label">{{ table }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .table-tree {
      user-select: none;
      font-size: 12px;
      color: #d4d4d4;
    }

    .tree-node {
      display: flex;
      align-items: center;
      padding: 4px 8px;
      cursor: pointer;
      transition: background 0.15s;
      gap: 6px;

      &:hover {
        background: #2a2d2e;
      }

      &.selected {
        background: #094771;
      }
    }

    .tree-children {
      margin-left: 12px;
    }

    .node-icon {
      font-size: 11px;
      width: 14px;
      text-align: center;
    }

    .node-label {
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .node-count {
      color: #858585;
      font-size: 11px;
    }

    .level-2 {
      padding-left: 12px;
    }

    .level-3 {
      padding-left: 24px;
    }

    .level-4 {
      padding-left: 36px;
    }

    .table-item {
      &:hover {
        background: #2a2d2e;
      }

      &.selected {
        background: #094771;
        font-weight: 600;
      }
    }
  `]
})
export class DynamicTableTreeComponent {
  @Input() tables: string[] = [];
  @Output() tableSelected = new EventEmitter<string>();

  isExpanded = true;
  isDatabaseExpanded = true;
  isTablesExpanded = true;
  selectedTable: string | null = null;

  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }

  toggleDatabase(): void {
    this.isDatabaseExpanded = !this.isDatabaseExpanded;
  }

  toggleTables(): void {
    this.isTablesExpanded = !this.isTablesExpanded;
  }

  selectTable(table: string, event: Event): void {
    event.stopPropagation();
    this.selectedTable = table;
    this.tableSelected.emit(table);
  }
}

