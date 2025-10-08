import { CanActivateFn } from '@angular/router';
import { ModalService } from '../../services/modal-service/modal-service';
import { inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export const exitConfirmGuard: CanActivateFn = async (route, state) => {
  const modalService = inject(ModalService);

  const confirmed = await firstValueFrom(
    modalService.confirm(
      'Tienes cambios sin guardar. ¿Deseas salir?',
      'Atención',
      'warning',
      'Salir',
      'Quedarse',
      {
        popup: 'my-popup-class',
        confirmButton: 'my-confirm-button',
        cancelButton: 'my-cancel-button'
      }
    )
  );

  return confirmed;
};
