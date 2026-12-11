import { Component, input } from '@angular/core';
import { HlmFieldImports } from '@spartan-ng/helm/field';

@Component({
  selector: 'essi-form-field',
  imports: [HlmFieldImports],
  template: `
    <div hlmField [attr.data-invalid]="error().length > 0 ? 'true' : null">
      @if (label().length > 0) {
        <label hlmFieldLabel [for]="controlId()">
          {{ label() }}
          @if (required()) {
            <span class="text-destructive">*</span>
          }
        </label>
      }
      <div hlmFieldContent>
        <ng-content />
        @if (hint().length > 0 && error().length === 0) {
          <p hlmFieldDescription>{{ hint() }}</p>
        }
        <p hlmFieldError class="min-h-[var(--ui-field-error-reserve)]">
          @if (error().length > 0) {
            {{ error() }}
          }
        </p>
      </div>
    </div>
  `,
})
export class EssiFormField {
  readonly label = input<string>('');
  readonly controlId = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly required = input<boolean>(false);
}
