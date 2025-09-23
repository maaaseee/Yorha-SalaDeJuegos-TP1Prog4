import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'chatDate',
  standalone: true
})
export class ChatDatePipe implements PipeTransform {
  private datePipe = new DatePipe('es-AR'); // 👈 tu locale

  transform(value: string | Date | null): string | null {
    if (!value) {
      return null;
    }

    const today = new Date();
    const messageDate = new Date(value);

    // Comprobamos si la fecha del mensaje es el día de hoy
    const isToday = messageDate.getFullYear() === today.getFullYear() &&
                    messageDate.getMonth() === today.getMonth() &&
                    messageDate.getDate() === today.getDate();

    if (isToday) {
      return this.datePipe.transform(messageDate, 'shortTime');
    } else {
      return this.datePipe.transform(messageDate, 'short');
    }
  }
}
