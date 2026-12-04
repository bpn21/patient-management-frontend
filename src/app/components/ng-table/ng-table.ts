import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, output, TemplateRef } from '@angular/core';

export interface NgTableColumn {
  name: string;
  label: string;
  field: string;
  align?: 'left' | 'center' | 'right';
}

export interface NgTablePagination {
  has_next: boolean;
  has_prev: boolean;
}

@Component({
  selector: 'app-ng-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './ng-table.html',
  styleUrl: './ng-table.scss',
})
export class NgTable {
  rows = input<any[]>([]);
  columns = input<NgTableColumn[]>([]);
  grid = input<boolean>(false);
  pagination = input<NgTablePagination>({ has_next: false, has_prev: false });

  next = output<void>();
  prev = output<void>();

  actionsTpl = contentChild<TemplateRef<any>>('actions');
}
