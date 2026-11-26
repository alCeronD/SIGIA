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
 * @param {boolean} [isAssociating=false] - Indica si se activa el modo de asociación (`true`)
 *   o de registro de placa nueva (`false`).
 * @returns {void}
 */
function viewPlacaInputs(isAssociating = false) {
  if (!isAssociating) {
    // Placa nueva
    contentPlaca.style.display = 'flex';
    contentPlaca.style.flexDirection = 'column';
    inputPlaca.style.display = 'grid';
    inputSerie.style.display = 'grid';
    tablePlaca.style.display = 'none';
    selectPlaca.style.display = 'none';
    placaAssocContent.style.display = 'none';
    // Elimino el atributo de la placa y de la serie asociada para evitar enviar campos vacios adicionales.
    searchPlaca.removeAttribute('name');
    serialPlacaAssoc.removeAttribute('name');
    elm_placa.setAttribute('name', 'elm_placa');
    elm_serie.setAttribute('name', 'elm_serie');
    elm_placa.value = '';
    elm_serie.value = '';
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
    elm_placa.removeAttribute('name');
    elm_serie.removeAttribute('name');
    elm_placa.value = '';
    elm_serie.value = '';
    searchPlaca.value = '';
    serialPlacaAssoc.value = '';
    tbodyPlacaResult.innerHTML = '';
  }
}

/**
 * setter para re asignar los valores al campo de busqueda
 *
 * @export
 * @param {*} key - la llave del objeto, puede ser la llave busqueda o tipo
 * @param {*} value - el valor asignar
 */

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
