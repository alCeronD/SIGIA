import { openModal } from '../../../../public/assets/js/utils/cases.js';
import { ElementosViewController } from './ElementosView/ControllerElementosView.js';
import { buttons, formsAddElement, modals } from './ElementosView/SelectorsElementosView.js';
document.addEventListener('DOMContentLoaded', () => {
  let Elm = new ElementosViewController();
  Elm.paginate();

  // button de accion para desplegar el modal de crear elemento nuevo.
  buttons.btnAddElement.addEventListener('click', (f) => {
    openModal(modals.addElement);
  });
});
