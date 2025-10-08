// src/app/services/modal.service.ts
import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { from, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalService {

  confirm(
    message: string,
    title: string = 'Confirmación',
    icon: SweetAlertIcon = 'warning',
    confirmButtonText: string = 'Sí',
    cancelButtonText: string = 'Cancelar',
    customClass?: { popup?: string; title?: string; confirmButton?: string; cancelButton?: string }
  ): Observable<boolean> {
    const swalPromise = Swal.fire({
      title,
      text: message,
      icon,
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText,
      customClass, // Aplicar estilos personalizados
      reverseButtons: true
    }).then(result => result.isConfirmed);

    return from(swalPromise);
  }
}
