import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ng-btn',
  imports: [],
  templateUrl: './ng-btn.html',
  styleUrl: './ng-btn.scss',
})
export class NgBtn {
  @Input() label: string = '';
  @Input() color: string = 'btn-primary';
  @Input() size: string = '';
  @Input() outline: boolean = false;
  @Input() rounded: boolean = false;
  @Input() disabled: boolean = false;
  @Input() type: string = 'button';
  @Input() icon = '';
  @Input() customClass = '';
  @Input() loading: boolean = false;

  btnClass(): string {
    const variant = this.outline ? this.color.replace('btn-', 'btn-outline-') : this.color;
    const sz = this.size ? `btn-${this.size}` : '';
    const round = this.rounded ? 'rounded-pill' : '';
    return `btn ${variant} ${sz} ${round} ${this.customClass}`.trim();
  }
}
