import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { SafeAreaProvider, SafeAreaView, ScrollView, View } from '@ng-native/components';

@Component({
  selector: 'essi-mobile-screen',
  imports: [NgTemplateOutlet, SafeAreaProvider, SafeAreaView, ScrollView, View],
  template: `
    <ng-template #projectedBody>
      <ng-content />
    </ng-template>
    <safe-area-provider>
      <safe-area-view class="flex-1 bg-[var(--app-color-surface-1-main)]">
        @if (scrollable()) {
          <scroll-view class="flex-1">
            <view class="flex-1 gap-4 p-5">
              <ng-container [ngTemplateOutlet]="projectedBody" />
            </view>
          </scroll-view>
        } @else {
          <view class="flex-1 gap-4 p-5">
            <ng-container [ngTemplateOutlet]="projectedBody" />
          </view>
        }
      </safe-area-view>
    </safe-area-provider>
  `,
  styles: `
    :host {
      flex: 1;
    }
  `,
})
export class EssiMobileScreen {
  readonly scrollable = input<boolean>(true);
}
