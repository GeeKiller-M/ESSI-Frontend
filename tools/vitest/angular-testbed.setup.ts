import '@angular/compiler';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';

const testBed = getTestBed();
if (testBed.platform === null) {
  testBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
}
