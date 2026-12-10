import {
  addClassItem,
  createI,
  InitComponents,
} from '../../../../../public/assets/js/utils/index.js';

/**
 * Alterna el modo de captura de la placa en el formulario de registro de elementos,
 * ajustando la visibilidad de los campos, los atributos `name` para el envío y
 * limpiando los valores previos.
 *
 * - `false` (Placa nueva): Muestra los campos de creación manual (`elm_placa`, `elm_serie`)
 *   y deshabilita el envío de los campos de búsqueda/asociación.
 * - `true` (Asociar placa): Muestra el buscador y la tabla de placas existentes,
 *   reasigna los `name` hacia los campos asociados y limpia resultados anteriores.
 *
 * @export
 * @param {boolean} [isAssociating=false] - Indica si se activa el modo de asociación (`true`)
 *   o de registro de placa nueva (`false`).
 * @param {Object} elements - Referencias explícitas a los nodos del DOM involucrados.
 * @returns {void}
 */
export function viewPlacaInputs(isAssociating = false, elements) {
  const {
    contentPlaca,
    inputPlaca,
    inputSerie,
    tablePlaca,
    selectPlaca,
    placaAssocContent,
    searchPlaca,
    serialPlacaAssoc,
    elmPlaca,
    elmSerie,
    tHeaderPlacaResult,
    tbodyPlacaResult,
    tfooterPlacaResult,
  } = elements;

  if (!isAssociating) {
    // Placa nueva
    contentPlaca.style.display = 'flex';
    contentPlaca.style.flexDirection = 'row';
    inputPlaca.style.display = 'grid';
    inputSerie.style.display = 'grid';
    tablePlaca.style.display = 'none';
    selectPlaca.style.display = 'none';
    placaAssocContent.style.display = 'none';
    // Elimino el atributo de la placa y de la serie asociada para evitar enviar campos vacios adicionales.
    searchPlaca.removeAttribute('name');
    serialPlacaAssoc.removeAttribute('name');
    elmPlaca.setAttribute('name', 'elm_placa');
    elmSerie.setAttribute('name', 'elm_serie');
    elmPlaca.value = '';
    elmSerie.value = '';
  } else {
    // Asociar placa
    contentPlaca.style.display = 'none';
    inputPlaca.style.display = 'none';
    inputSerie.style.display = 'none';
    selectPlaca.style.display = 'grid';
    serialPlacaAssoc.readOnly = true;
    tablePlaca.style.display = 'grid';
    placaAssocContent.style.display = 'grid';
    // Agrego el name a los atributos para enviarlos en caso de que el usuario requiera Adicionar una nueva placa.
    searchPlaca.setAttribute('name', 'elm_placa');
    serialPlacaAssoc.setAttribute('name', 'elm_serie');
    elmPlaca.removeAttribute('name');
    elmSerie.removeAttribute('name');
    elmPlaca.value = '';
    elmSerie.value = '';
    searchPlaca.value = '';
    serialPlacaAssoc.value = '';
    tbodyPlacaResult.innerHTML = '';
    tfooterPlacaResult.innerHTML = '';
  }
}

/**
 * setter para re asignar los valores al campo de busqueda
 *
 * @export
 * @param {*} key - la llave del objeto, puede ser la llave busqueda o tipo
 * @param {*} value - el valor asignar
 * @param {*} objFiltro - el objeto de referencia que vamos a trabajar, asi le damos un contexto INTERNO Indicando que objFiltro sera un objeto que vamos a manipular
 */
export function setEstadoFiltro(key, value, objFiltro) {
  const { estadoFiltros } = objFiltro;
  objFiltro[key] = value;
}

/**
 * Funcion auxiliar para ocultar/mostrar los inputs de la seccion - tipo de elemento al registrar un nuevo elemento
 *
 * @export
 * @param {boolean} [status=false] - flag para determinar que y cuando debe de ocultar lo elementos.
 * @param {Object} elements - Referencias explícitas a los nodos del DOM involucrados.
 * @returns {void}
 */
export function viewTpElementoInputs(status = false, elements) {
  const { checkboxTpElemento, undMedida, inputCantidad } = elements;
  // Inicializar select de unidad de medida
  if (status) {
    inputCantidad.readOnly = true;
  } else {
    inputCantidad.readOnly = false;
  }

  // estaba duplicado dentro del if/else, se saco del if y solo se cambio la propidad readOnly dependiendo de la flag.
  checkboxTpElemento.style.display = 'grid';
  undMedida.value = '1';
  inputCantidad.value = 1;

  // inicializamos el select de unidad de medida.
  InitComponents.initSelect();
}

/**
 * Reiniciar el formulario de creacion de un nuevo elemento.
 *
 * @export
 * @param {*} form
 */
export function resetFormAddElement(form) {
  const inputs = form.querySelectorAll('input, textarea, select');

  inputs.forEach((input) => {
    if (input.type === 'checkbox' || input.type === 'radio') {
      input.checked = false;
      input.disabled = false;
    } else if (input.tagName === 'SELECT') {
      // oculto los elementos
      const option = input.querySelector('option');
      option.selected = 'selected';
      option.disabled = 'disabled';
      option.selectedIndex = 0;
    } else {
      input.value = '';
      input.readOnly = false;
    }
  });

  const tpElementoDiv = form.querySelector('.checkboxTpElemento');
  if (tpElementoDiv) {
    tpElementoDiv.style.display = 'none';
  }
  const placaAssocContent = document.querySelector('.placaAssocContent');
  const tbodyPlacaResult = document.querySelector('#tbodyPlacaResult');
  placaAssocContent.style.display = 'none';
  tbodyPlacaResult.innerHTML = '';
}

/**
 * Validamos que la opcion :'asociar placa', 'nueva placa', 'tipo de elemento' hayan sido seleccionados
 *
 * @export
 * @param {*} inputRadio
 * @returns {*}
 */
export function validateValueChecked(inputRadio = null) {
  if (!inputRadio) return false;
  return Array.from(inputRadio).some((radio) => radio.checked);
}
