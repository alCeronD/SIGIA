import { HttpData } from '../../js/utils/HttpData.js';
import { addClassItem, createBtn, createI } from './index.js';

/**
 * Clase para renderizar datos y ejecutar procesos transaccionales.
 * @constructor - el constructor recibe un objeto, este objeto tiene los botones especificos para la acción, tiene un value, una key y un action, value contiene toda la logica de personalizacion del boton, ya sea su color, asignacion de atributos, ids, datas, entre otros, key es la clase inicial y action es una function especifica que ejecuta el boton en el evento click.
 * @export - la clase se exporta para darle uso en otros modulos y/o tablas.
 * @class Render
 * @typedef {Render}
 * @extends {HttpData} - Clase que extiende de httpData, esta clase tiene la forma de hacer envios de peticiones al backend.
 */
export class Render {
  #data = {};
  #actualPage = null;
  #dataPaginate = {};
  #objBotones = {};
  #http = null;
  constructor(buttons = {}, httpInstance = null) {
    // aplicamos spread (copiamos) el objeto recibido y lo guardamos en la propiedad.
    this.#objBotones = { ...buttons };
    this.#actualPage = 1;
    this.#http = httpInstance || new HttpData();
  }

  /**
   * Function para renderizar elementos en la tabla, esta funcion se envian ciertos parametros y me renderiza en base a las cabeceras del header.
   *
   * @async
   * @param {string} [url=''] - Url para solicitar el recurso de los datos
   * @param {HTMLElement|HTMLTableSectionElement} [bodyTbl=null] - Elemento dom del body de la tabla
   * @param {HTMLElement|HTMLTableSectionElement} [headerTable=null] - Elemento dom del header de la tabla
   * @param {string} [id=''] - el id primario del recurso que vamos a acceder, esto requererido para adjuntar el id como dataset en el boton.
   * @param {Object.<string, string>} [customText={}] - objeto clave valor que contiene el campo que queremos personalizar, ejemplo = tp_status, usamos ese campo para validar su existencia y colocar en texto si esta habilitado o inhabilitado.
   * @returns {Promise<void>} No retorna nada
   */
  renderData({
    bodyTbl = null,
    headerTable = null,
    id = '',
    data = {},
    customText = {},
    buttons = {},
    footer = null,
  } = {}) {
    try {
      const params = {
        bodyTbl: bodyTbl,
        headerTable: headerTable,
        id: id,
        data: data,
        customText: customText,
        buttons: buttons,
        footer: footer,
      };

      // validamos que el objeto no tenga nada, si tiene algo, se aplica un spread para renderizar los datos con los botones de accion
      if (Object.keys(buttons).length != 0) {
        this.#objBotones = { ...params.buttons };
      }

      let fragmentBody = document.createDocumentFragment();
      this.#data = { ...params.data };
      params.bodyTbl.innerHTML = '';
      params.data.forEach((element) => {
        let tr = document.createElement('tr');
        let tdItem = null;
        let buttons = null;
        const itemElement = element;
        const idRow = itemElement[id];
        for (const [clave, valor] of Object.entries(itemElement)) {
          // uso el encadenamiento opcional, si no encuentra nada, devuelve undefined.
          const thElement = headerTable?.querySelector(`#${clave}`)?.getAttribute('id');
          // vamos a renderizar solo lo que esta en la tabla con sus respectivos ids validanto que el id de los encabezados sean iguales a las claves de la data a renderizar
          if (thElement === clave) {
            tdItem = document.createElement('td');

            tdItem.innerText = valor;
            // validamos si el valor es un objeto, esto significa que dentro de la variable data se encuentran los botones asignados para cada registro, asi que solamente implementamos un spread a la propiedad de los botones y aplicamos un continue para que este no renderice otro elemento, solo aplica cuando hay objetos con propiedades de botones.
            if (typeof valor === 'object') {
              this.#objBotones = { ...valor };
              continue;
            }
            // Aca tiene que ir la opcion de los botones.
            tr.append(tdItem);
          }
        }

        buttons = this.createButtons(idRow, element);
        tr.append(buttons);
        fragmentBody.appendChild(tr);
      });
      bodyTbl.appendChild(fragmentBody);

      // buscar de la tabla extraer el header para conocer la cantidad de columnas y de ahi capturar la data.
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * Function INTERNA para renderizar los botones de acción y habilitar un callback para ejecutar algun proceso.
   *
   * @param {string} [idRow=''] - el id de cada fila para asi implementar el id en el boton en caso de ser requerido
   * @param {string} [fullRow={}] - toda la fila con la informacion del elemento, esto recibe un objeto
   * @returns {*}
   */
  createButtons(idRow = '', fullRow = {}) {
    let tdOptions = document.createElement('td');
    for (const [key, value] of Object.entries(this.#objBotones)) {
      let buttons = createBtn(key);
      // validamos si el value es una function o en su defecto solo texto, si es una function, ejecutar.
      if (typeof value.value === 'function') {
        /**
         * Ejecuta el renderizado de la fila y maneja los elementos del DOM.
         * @param {object} fullRow - Los datos completos de la fila actual.
         * @param {HTMLElement} buttons - El contenedor de botones del DOM.
         * @returns {string|HTMLElement} El resultado del renderizado.
         */
        const textResult = value.value(fullRow, buttons);
        if (textResult) buttons.innerText = textResult;
      } else {
        buttons.innerText = value.value;
      }
      buttons.dataset.id = idRow;
      tdOptions.append(buttons);

      // definimos si es un tipo de function y ejecutamos.
      if (typeof value.action === 'function') {
        buttons.addEventListener('click', (f) => {
          f.preventDefault();
          f.stopPropagation();
          // me ejecuta la function que esta en el objeto del boton en la propiedad, action.
          value.action(idRow, fullRow);
        });
      }
    }
    return tdOptions;
  }

  /**
   * Function para renderizar los botones del paginado en caso de ser requerido.
   *
   * @param {HTMLElement|HTMLTableSectionElement} [selector=null] - Selector en donde se renderizara la informacion
   * @param {{}} [dataPaginate={}] - Objeto que contiene la informacion requerida para la paginacion como la cantidad de paginas que hay y cantidad de registros
   */
  renderPaginate(dataPaginate = {}, selector = null) {
    // RE asigno la propiedad antes de renderizar para mantener al dia los datos de la paginacion, esto para no generar errores en el volcado de datos, No borrar, es importante.
    this.#dataPaginate = dataPaginate;
    selector.innerHTML = '';
    const fragmentContainer = document.createDocumentFragment();
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.setAttribute('colspan', '6');
    tr.append(td);

    const containerPaginate = document.createElement('div');
    addClassItem(containerPaginate, { container: 'containerPaginate' });
    const ul = document.createElement('ul');

    let iBtnPreview = createI('chevron_left');
    let iBtnNext = createI('chevron_right');
    addClassItem(iBtnNext, { materialIcon: 'material-icons' });
    addClassItem(iBtnPreview, { materialIcon: 'material-icons' });

    iBtnNext.style.pointerEvents = 'none';
    iBtnPreview.style.pointerEvents = 'none';
    // INICIAMOS EN 1 y lo extraemos porque lo usaremos en el if y else.
    let actualPage = 1;

    // validamos mostrar los numeros de paginas entre 1 a 5, en caso contrario, hacer un calculo y mostrar las paginas de 2 o de 3 en 3.
    if (dataPaginate.cantidadPaginas >= 1 && dataPaginate.cantidadPaginas <= 5) {
      const liPreview = document.createElement('li');
      let li = null; // lo creamos por fuera porque una vez renderizemos. vamos a validar aplicar el estilo active cuando el usuario haga click.
      liPreview.style.cursor = 'pointer'; //hacemos que el li tenga pointerevent para dar click
      liPreview.style.pointerEvents = 'auto'; //hacemos que el li tenga pointerevent para dar click
      addClassItem(liPreview, { btnPaginate: 'btnPaginate' });
      liPreview.dataset.action = 'preview';

      if (parseInt(this.actualPage) === 1) {
        liPreview.classList.add('disabled');
      }

      liPreview.append(iBtnPreview);

      ul.append(liPreview);
      while (actualPage <= dataPaginate.cantidadPaginas) {
        li = document.createElement('li');
        li.innerText = actualPage;
        addClassItem(li, { wavesEffect: 'waves-effect', liPaginate: 'liPaginate' });
        li.dataset.actualpage = actualPage;
        // si estas en la pagina actual entonces agregarle la clase para determinar que esta activa.
        if (actualPage === parseInt(this.actualPage)) {
          addClassItem(li, { active: 'active' });
        } else {
          li.classList.remove('active');
        }

        ul.append(li);
        if (actualPage > dataPaginate.cantidadPaginas) break;
        actualPage++;
      }
      const liNext = document.createElement('li');
      addClassItem(liNext, { btnPaginate: 'btnPaginate' });
      liNext.dataset.action = 'next';
      if (actualPage === dataPaginate.cantidadPaginas) {
        liNext.classList.add('disabled');
      }

      liNext.append(iBtnNext);
      liNext.style.cursor = 'pointer'; //hacemos que el li tenga pointerevent para dar click
      liNext.style.pointerEvents = 'auto'; //hacemos que el li tenga pointerevent para dar click
      ul.append(liNext);
      containerPaginate.append(ul);
    } else {
      // renderizar si son mas de 5 paginas de 2 en 2.
      const fragmentCustomPage = document.createDocumentFragment();
      // BOTON PREVIEW
      const liPreview = document.createElement('li');
      liPreview.style.cursor = 'pointer'; //hacemos que el li tenga pointerevent para dar click
      liPreview.style.pointerEvents = 'auto'; //hacemos que el li tenga pointerevent para dar click
      addClassItem(liPreview, { btnPaginate: 'btnPaginate' });
      liPreview.dataset.action = 'preview';
      if (this.actualPage === 1) liPreview.classList.add('disabled');

      liPreview.append(iBtnPreview);

      ul.append(liPreview);

      fragmentCustomPage.append(ul);

      // cantidad de botones definidas para visualizar en pantalla.
      const maxBotonesVisibles = 5;
      // calculamos rango dinamico entre la pagina actual
      let paginaInicio = Math.max(
        1,
        dataPaginate.paginaActual - Math.floor(maxBotonesVisibles / 2)
      );
      let paginaFin = paginaInicio + maxBotonesVisibles - 1;

      // Ajusta los límites si nos pasamos del total de páginas
      if (paginaFin > dataPaginate['cantidadPaginas']) {
        paginaFin = dataPaginate['cantidadPaginas'];
        paginaInicio = Math.max(1, paginaFin - maxBotonesVisibles + 1);
      }

      // objetivo - crear un set que me permita implementar las paginas entre el rango a crear
      let pagesToDraw = new Set();
      for (let index = paginaInicio; index <= paginaFin; index++) {
        let newNumber = index;
        pagesToDraw.add(newNumber);
      }

      pagesToDraw.forEach((element) => {
        const liActualPage = document.createElement('li');
        liActualPage.style.cursor = 'pointer';
        liActualPage.style.pointerEvents = 'auto';
        addClassItem(liActualPage, {
          btnPaginate: 'btnPaginate',
          liPaginate: 'liPaginate',
        });
        liActualPage.dataset.actualpage = element;
        liActualPage.innerText = element;

        let itemActualPage = parseInt(liActualPage.dataset.actualpage);
        if (itemActualPage === this.actualPage) {
          addClassItem(liActualPage, { active: 'active' });
        } else {
          ul.classList.remove('active');
        }
        ul.append(liActualPage);
        fragmentContainer.append(ul);
      });

      // BOTON NEXT
      const liNext = document.createElement('li');
      addClassItem(liNext, { btnPaginate: 'btnPaginate' });
      liNext.dataset.action = 'next';
      if (actualPage === dataPaginate.cantidadPaginas) liNext.classList.add('disabled');
      liNext.append(iBtnNext);
      liNext.style.cursor = 'pointer'; //hacemos que el li tenga pointerevent para dar click
      liNext.style.pointerEvents = 'auto'; //hacemos que el li tenga pointerevent para dar click

      ul.append(liNext);

      fragmentContainer.append(ul);
      containerPaginate.append(fragmentContainer);
    }
    td.append(containerPaginate);

    selector.append(tr);
  }

  /**
   * Crea y renderiza de forma dinámica un elemento `<select>` con sus opciones dentro de un contenedor DOM.
   *
   * @param {Object} [options={}] - Objeto de configuración.
   * @param {HTMLElement|null} [options.container=null] - Elemento del DOM donde se insertará el elemento `<select>`.
   * @param {Record<string, string>} [options.data={}] - Objeto clave-valor para generar las opciones (`key` para el atributo ID/value, `value` para el texto visible).
   * @param {*} [param0.id=''] - id para implementar como selector en el item
   * @param {string} [options.textLabel=''] - Texto visible de la etiqueta `<label>`.
   * @param {string} [options.textOption=''] - Texto visible para la opción por defecto (deshabilitada y seleccionada).
   * @param {bool} [options.isRequired = false] - flag para determinar si el selector es obligatorio o no.
   */
  renderSelects({
    container = null,
    data = {},
    id = '',
    textLabel = '',
    textOption = '',
    name = '',
    isRequired = true,
  } = {}) {
    container.innerHTML = '';
    let fragmentSelect = document.createDocumentFragment();
    let label = document.createElement('label');
    let option = document.createElement('option');
    let select = document.createElement('select');
    select.setAttribute('name', name);
    // option.disabled = true;
    option.selected = true;
    option.value = '';
    option.innerText = textOption;
    label.innerText = isRequired === true ? `${textLabel} *` : textLabel;

    // si no esta vacio, implementar el id
    if (id) select.setAttribute('id', id);

    // implementamos el optiondisabled.
    select.append(option);

    for (const [key, value] of Object.entries(data)) {
      const optionItem = document.createElement('option');
      optionItem.textContent = value;
      optionItem.value = key;
      optionItem.id = key;
      select.appendChild(optionItem);
    }
    fragmentSelect.append(label);
    fragmentSelect.append(select);

    if (container instanceof HTMLElement) {
      container.append(fragmentSelect);
    }
  }

  /**
   * Description placeholder
   *
   * @param {HTMLElement} [container=null] - Contenedor en donde deben de estar los botones de acción de la paginación
   * @param {Function} [callback=() => {}] - Función a ejecutar luego de ejecutar la lógica de negocio de la paginación
   * @returns {void) => void}
   */
  executePaginate(container = null, callback) {
    if (!container) return;

    container.addEventListener('click', async (f) => {
      f.stopPropagation();
      f.preventDefault();
      // ejecutamos el evento para una pagina en especifico.
      if (f.target.closest('.liPaginate')) {
        let actualPageData = f.target.closest('.liPaginate')
          ? parseInt(f.target.dataset.actualpage, 10)
          : 1;

        // Validamos si la pagina actual del item li es igual al que esta asignado en la propiedad, en caso de ser asi, no hacemos la petición.
        if (actualPageData === this.#actualPage) return;

        // asigno la pagina seleccionada a la propiedad porque la vamos a re usar en el renderPaginate para pintar la pagina seleccionada
        this.#actualPage = actualPageData;
        await callback({ pagina: this.actualPage });
        return;
      }

      let btnValue = f.target.closest('.btnPaginate') ? f.target.dataset.action : null;

      // EJECUTAMOS LOS EVENTOS PARA LOS BOTONES BTNPAGINATE
      if (f.target.closest('.btnPaginate')) {
        if (!btnValue) return;
        if (btnValue === 'preview') {
          if (this.actualPage === 1) return;
          // re asignamos la pagina recibida por la peticion para asi reducir el valor y re enviar la peticion con la pagina anterior.
          this.actualPage = this.#dataPaginate.paginaActual;
          this.actualPage--;

          if (this.actualPage < 1) {
            this.actualPage = 1;
          }
        }
        if (btnValue === 'next') {
          // validamos si es la última página para asi no ejecutar la peticion
          if (this.actualPage === this.#dataPaginate.cantidadPaginas) return;
          this.actualPage++;

          if (this.actualPage >= this.#dataPaginate.cantidadPaginas) {
            this.actualPage = this.#dataPaginate.cantidadPaginas;
          }
        }
        // ejecutamos funcion que recibimos por parametro
        await callback({ pagina: this.actualPage });
      }
    });
  }

  /**
   * getData y send data son opciones momentaneas para la implementacion de desheredar la clase render y httpd
   *
   * @async
   * @param {*} url
   * @param {string} [method='GET']
   * @param {{}} [parameters={}]
   * @param {boolean} [asText=false]
   * @param {{}} [data={}]
   * @returns {unknown}
   */
  async getData(url, method = 'GET', parameters = {}, asText = false, data = {}) {
    return await this.#http.getData(url, method, parameters, asText, data);
  }

  async sendData(url, method = 'POST', data = {}) {
    return await this.#http.sendData(url, method, data);
  }

  // void para guardar la pagina en la propiedad del objeto.

  set actualPage(page) {
    this.#actualPage = page;
  }

  set dataPaginate(paginate) {
    this.#dataPaginate = paginate;
  }

  set objBotones(buttons) {
    this.#objBotones = buttons;
  }

  get objBotones() {
    return this.#objBotones;
  }

  get actualPage() {
    return this.#actualPage;
  }

  get dataPaginate() {
    return this.#dataPaginate;
  }
}
