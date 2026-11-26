import { debounce, openModal } from '../../../../public/assets/js/utils/cases.js';
import { ElementosViewController } from './ElementosView/ControllerElementosView.js';
import {
  buttons,
  estadoFiltros,
  filtroTipo,
  formsAddElement,
  inputBusqueda,
  modals,
  typeElements,
} from './ElementosView/SelectorsElementosView.js';
document.addEventListener('DOMContentLoaded', () => {
  let Elm = new ElementosViewController();
  Elm.paginate();

  // button de accion para desplegar el modal de crear elemento nuevo.
  buttons.btnAddElement.addEventListener('click', (f) => {
    openModal(modals.addElement);
  });

  formsAddElement.inputs.nuevaPlacaRadio.forEach((inputRadio) => {
    inputRadio.addEventListener('change', (e) => {
      if (e.target.id === 'nuevaPlaca') {
        // Inputs para nueva placa
        viewPlacaInputs(false);
      } else if (e.target.id === 'selectPlaca') {
        viewPlacaInputs(true);
      }
    });
  });
});
