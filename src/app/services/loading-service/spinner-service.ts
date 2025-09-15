import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SpinnerService {
  private _loading = signal(false);

  // Expose the signal as a readonly signal
  public readonly loading = this._loading.asReadonly();

  start() {
    this._loading.set(true);
  }

  stop() {
    this._loading.set(false);
  }
}
