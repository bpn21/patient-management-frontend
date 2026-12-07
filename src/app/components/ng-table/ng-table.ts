import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, output, TemplateRef } from '@angular/core';
import { NgTableColumn, NgTablePagination } from '../../models/model';
import { NgBtn } from '../ng-btn/ng-btn';
@Component({
  selector: 'app-ng-table',
  standalone: true,
  imports: [NgTemplateOutlet, NgBtn],
  templateUrl: './ng-table.html',
  styleUrl: './ng-table.scss',
})
export class NgTable {
  rows = input<any[]>([]);
  columns = input<NgTableColumn[]>([]);
  grid = input<boolean>(false);
  pagination = input<NgTablePagination>({ has_next: false, has_prev: false });

  nextLoading = input<boolean>(false);
  prevLoading = input<boolean>(false);

  next = output<void>();
  prev = output<void>();

  actionsTpl = contentChild<TemplateRef<any>>('actions');
}
