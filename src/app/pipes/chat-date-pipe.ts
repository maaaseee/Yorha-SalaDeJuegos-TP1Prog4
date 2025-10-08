import { DatePipe, registerLocaleData } from '@angular/common';
import localeEsAR from '@angular/common/locales/es-AR';
import { Pipe, PipeTransform } from '@angular/core';

registerLocaleData(localeEsAR);

@Pipe({
  name: 'chatDate',
  standalone: true
})
export class ChatDatePipe implements PipeTransform {
  private datePipe = new DatePipe('es-AR');

  transform(value: string | Date | null | undefined): string {
    if (!value) return '';

    const messageDate = value instanceof Date ? value : new Date(value);
    if (isNaN(messageDate.getTime())) return '';

    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const messageStart = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());

    const diffDays = (todayStart.getTime() - messageStart.getTime()) / (1000 * 60 * 60 * 24);
    const sameYear = messageDate.getFullYear() === today.getFullYear();

    // Reglas de formato, en orden de prioridad
    const formatRules: { check: () => boolean; format: string | ((d: Date) => string) }[] = [
      { check: () => diffDays === 0, format: 'HH:mm' }, // Hoy
      { check: () => diffDays === 1, format: (d: Date) => `Ayer, ${this.datePipe.transform(d, 'HH:mm')}` }, // Ayer
      { check: () => sameYear, format: 'dd/MM HH:mm' }, // Mismo año
      { check: () => true, format: 'dd/MM/YYYY HH:mm' } // Años anteriores
    ];

    // Busca la primera regla que aplique
    const rule = formatRules.find(r => r.check());

    // Si la regla usa función, la ejecuta; si no, formatea con DatePipe
    if (typeof rule?.format === 'function') {
      return rule.format(messageDate);
    }

    return this.datePipe.transform(messageDate, rule?.format ?? 'short') ?? '';
  }
}
