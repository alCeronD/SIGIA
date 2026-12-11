import {
  InitComponents,
  METHOD,
  Render,
  StorageHelper,
  Validator,
  addClassItem,
  closeModal,
  createCheckboxex,
  createI,
  debounce,
  initAlert,
  mostrarConfirmacion,
  openModal,
  validateFormData,
} from '../../../../../public/assets/js/utils/index.js';
import { ApiElementosView } from './ApiElementosView.js';
import {
  resetFormAddElement,
  setEstadoFiltro,
  validateValueChecked,
  viewPlacaInputs,
  viewTpElementoInputs,
} from './FunctionsElementosView.js';
import {
  buttons,
  estadoFiltros,
  fieldLabelsStore,
  filtroTipo,
  formChangeStatus,
  formsAddElement,
  inputBusqueda,
  modals,
  tableElements,
  typeElements,
  urlModulo,
} from './SelectorsElementosView.js';
// controlador de la vista ElementosView
export class ElementosViewController {
  #Render = new Render();
  #Api = new ApiElementosView();
  #Areas = {};
  #Categorias = {};
  #EstadosElementos = {};
  #Marcas = {};
  #objSearch = {}; //objeto para guardar propiedades acerca de los filtros de busqueda.
  #dataPaginate = {};
  #currentSearchPlaca = {}; // Objeto para realizar la busqueda en "asociar placa"
  constructor() {
    this.init();
  }

  // inicializar los datos con dependencias.
  async init() {
    await this.loadDependencies();
    this.render();
    this.#renderSelectsFromAddElement();
    this.#renderSelectFromChangeStatus();
    this.#initBinds(); //inicializador de listeners
  }

  /**
   * Funcionalidad para cargar datos pre requeridos en el modulo como las areas, marcas y categorias que estan asociadas a los elementos, esto lo implementamos y guardamos en localStorage para evitar realizar nuevamente las peticiones.
   *
   * @async
   * @returns {*}
   */
  async loadDependencies() {
    try {
      const areas = StorageHelper.getValue('areas');
      const marcas = StorageHelper.getValue('marcas');
      const categorias = StorageHelper.getValue('categorias');
      const estadosElementos = StorageHelper.getValue('estadosElementos');
      if (!areas) {
        this.#Areas = await this.#Api.getAreas();
        StorageHelper.addValue({ key: 'areas', item: JSON.stringify(this.#Areas.data) });
      }

      if (!marcas) {
        this.#Marcas = await this.#Api.getMarcas();
        StorageHelper.addValue({ key: 'marcas', item: JSON.stringify(this.#Marcas.data) });
      }
      if (!categorias) {
        this.#Categorias = await this.#Api.getCategorias();
        StorageHelper.addValue({ key: 'categorias', item: JSON.stringify(this.#Categorias.data) });
      }

      if (!estadosElementos) {
        this.#EstadosElementos = await this.#Api.getEstados();
        StorageHelper.addValue({
          key: 'estadosElementos',
          item: JSON.stringify(this.#EstadosElementos.data),
        });
      }
    } catch (error) {
      // devolver un mensaje de error en los datos.
      console.error('Error cargando dependencias:', error);
    }
  }

  /**
   * Funcionalidad que consiste en renderizar los datos de los elementos en la tabla.
   *
   * @async
   * @param {{}} [search={}]
   * @returns {*}
   */
  async render(search = {}) {
    try {
      this.#objSearch = {
        ...this.#objSearch,
        ...search,
      };

      const responseData = await this.#Api.getElementos(this.#objSearch);

      // asignamos las propiedades de la paginacion al objeto
      let dataPaginate = {};
      dataPaginate = {
        totalRegistros: responseData.data.totalRegistros,
        paginaActual: responseData.data.paginaActual,
        cantidadPaginas: responseData.data.cantidadPaginas,
      };
      this.#dataPaginate = dataPaginate;

      // implementamos los botones de accion a cada registro y enviamos a renderizar
      const data = this.#setBtnsOnDataElements(responseData.data.data);

      this.#Render.renderData({
        bodyTbl: tableElements.tbody,
        headerTable: tableElements.header,
        footer: tableElements.footer,
        data: data,
      });

      this.#Render.renderPaginate(this.#dataPaginate, tableElements.footer);
    } catch (error) {
      console.error(error.message);
    }
  }

  /***
   * Funcionalidad que efectua el proceso de paginacion cada vez que el usuario selecciona una pagina a visualizar o en su defecto, pulsar el boton pagina siguiente o anterior.
   */
  paginate() {
    this.#Render.executePaginate(tableElements.footer, (pageParams = {}) =>
      this.render({ ...this.#objSearch, ...pageParams })
    );
  }

  /**
   * Funcion auxiliar para crear los botones y guardarlos en cada registro según su tipo de elemento, siendo devolutivo o consumible
   *
   * @param {{}} [data={}]
   * @returns {*}
   */
  #setBtnsOnDataElements(data = {}) {
    const newData = data.map((dta) => {
      let buttons = {
        btnInfo: {
          value: (row, button) => {
            button.setAttribute('data-id', `${row.ca_cod}`);
            button.setAttribute('data-nombre', `${row.ca_nombre}`);
            button.setAttribute('data-desc', `${row.ca_descripcion}`);
            addClassItem(button, { btnCategoria: 'btnCategoria' });

            let iconEditar = createI('border_color');
            button.appendChild(iconEditar);
            addClassItem(button, {
              btn: 'btn',
              waves: 'waves-effect',
              hoover: 'waves-yellow',
              cyan: 'cyan', //button color.
            });
          },
          key: 'btnEdit',
          action: (id, row) => this.#showInfo(id, row),
        },
        btnEdit: {
          value: (row, button) => {
            button.setAttribute('data-id', `${row.ca_cod}`);
            button.setAttribute('data-nombre', `${row.ca_nombre}`);
            button.setAttribute('data-desc', `${row.ca_descripcion}`);
            addClassItem(button, { btnCategoria: 'btnCategoria' });

            let iconEditar = createI('border_color');
            button.appendChild(iconEditar);
            addClassItem(button, {
              btn: 'btn',
              waves: 'waves-effect',
              hoover: 'waves-yellow',
              cyan: 'cyan', //button color.
            });
          },
          key: 'btnEdit',
          action: (id, row) => this.#editElement(id, row),
        },
        btnDelete: {
          value: (row, button) => {
            button.setAttribute('type', 'button');
            button.setAttribute('data-id', `${row.codigoElemento}`);
            button.setAttribute('class', 'btnStatus');
            addClassItem(button, { btnDelete: 'btnDelete' });
            let iconStatus = null;
            let propertiesButton = null;
            propertiesButton = { btn: 'btn', waves: 'waves-red', red: 'red' };
            iconStatus = createI('delete_forever');
            addClassItem(button, propertiesButton);
            button.appendChild(iconStatus);
          },
          key: 'btnDelete',
          action: (id, fullRow) => this.#deleteElement(id, fullRow),
        },
        btnChangeStatus: {
          value: (fullRow, button) => {
            button.setAttribute('type', 'button');
            button.setAttribute('class', 'btnStatus');
            addClassItem(button, { btnChangeStatus: 'btnChangeStatus' });
            let iconStatus = null;
            let propertiesButton = null;
            if (fullRow.estadoElemento === 'Disponible') {
              propertiesButton = { btn: 'btn', waves: 'waves-orange', orange: 'orange' };
              iconStatus = createI('clear');
            } else {
              propertiesButton = { btn: 'btn', waves: 'waves-green', green: 'green' };
              iconStatus = createI('check');
            }

            addClassItem(button, propertiesButton);
            button.appendChild(iconStatus);
          },
          key: 'btnChangeStatus',
          action: (id, fullRow) => this.#changeStatusElement(id, fullRow),
        },
      };
      if (dta.tipoElemento === 'Consumible') {
        buttons.btnOrder = {
          value: (idRow, button) => {
            button.setAttribute('class', 'btnOrder');
            let iconStatus = null;
            let propertiesButton = null;
            propertiesButton = { btn: 'btn', waves: 'waves-gray', gray: 'gray' };
            iconStatus = createI('receipt');
            addClassItem(button, propertiesButton);
            button.appendChild(iconStatus);
          },
          key: 'btnOrder',
          action: (id, idRow) => this.#createOrder(id, idRow),
        };
      }
      return {
        ...dta,
        actionButtons: buttons,
      };
    });
    return newData;
  }

  /** funcionalidad privada (#) para renderizar los selectores en los campos select de area, marca, categoria */
  #renderSelectsFromAddElement() {
    // casteamos todos los datos y renderizamos

    const areas = StorageHelper.getParsedValue({ key: 'areas' });
    const categorias = StorageHelper.getParsedValue({ key: 'categorias' });
    const marcas = StorageHelper.getParsedValue({ key: 'marcas' });

    const areasFormateada = areas.reduce((acc, item) => {
      acc[item.ar_cod] = item.ar_nombre;
      return acc;
    }, {});

    const categoriasFormateada = categorias.reduce((acc, item) => {
      acc[item.ca_id] = item.ca_nombre;
      return acc;
    }, {});

    const marcasFormateada = marcas.reduce((acc, item) => {
      acc[item.ma_id] = item.ma_nombre;
      return acc;
    }, {});

    this.#Render.renderSelects({
      container: formsAddElement.divs.areas,
      data: areasFormateada,
      id: 'selectAreas',
      textLabel: 'Departamento asociado',
      textOption: 'Seleccione una opcion',
      name: 'elm_area_cod',
    });

    this.#Render.renderSelects({
      container: formsAddElement.divs.categorias,
      data: categoriasFormateada,
      id: 'selectCategorias',
      textLabel: 'Categoria asociada',
      textOption: 'Seleccione una opcion',
      name: 'elm_categoria',
    });

    this.#Render.renderSelects({
      container: formsAddElement.divs.marcas,
      data: marcasFormateada,
      id: 'selectMarcas',
      textLabel: 'Marca del elemento',
      textOption: 'Seleccione una opcion',
      name: 'elm_ma_cod',
    });

    InitComponents.initSelect();
  }

  #renderSelectFromChangeStatus() {
    const estados = StorageHelper.getParsedValue({ key: 'estadosElementos' });

    const estadosFormateados = estados.reduce((acc, item) => {
      acc[item.est_el_cod] = item.est_nombre;
      return acc;
    }, {});

    const nameEstado = 'elm_cod_estado';
    this.#Render.renderSelects({
      container: formChangeStatus.divs.estados,
      data: estadosFormateados,
      id: 'selectEstadosElementos',
      textLabel: 'Estados del elemento',
      textOption: 'Seleccione una opcion',
      name: nameEstado,
    });

    InitComponents.initSelect();
  }

  // funcionalidad para dar inicio a los listeners
  #initBinds() {
    this.#bindSearchElement();
    this.#bindFilterElement();
    this.#bindTogglePlacaAddElement();
    this.#bindToggleTpElemento();
    this.#bindSearchPlaca();
    this.#bindPaginateSearchPlaca();
    this.#bindsCloseOpenModalAddElement();
    this.#bindCloseModalChangeStatus();
    this.#bindChangeListeners();
    this.#submitFormAddElement();
    this.#submitFormChangeStatus();
  }

  /** Listener para buscar un elemento */
  #bindSearchElement() {
    inputBusqueda.addEventListener(
      'input',
      debounce((f) => {
        f.preventDefault();
        let valueInput = f.target.value.trim();
        setEstadoFiltro('busqueda', valueInput, estadoFiltros);
        this.render(estadoFiltros);
      }, 500)
    );
  }

  /** Listener para buscar un elemento */
  #bindFilterElement() {
    filtroTipo.addEventListener('change', (e) => {
      e.stopPropagation();
      e.preventDefault();

      const selectedOption = e.target.options[e.target.selectedIndex].label.toLowerCase();
      if ([typeElements.dev, typeElements.consu].includes(selectedOption)) {
        setEstadoFiltro('tipo', selectedOption, estadoFiltros);
      } else {
        setEstadoFiltro('tipo', typeElements.all, estadoFiltros);
      }
      this.render(estadoFiltros);
    });
  }

  /** Listener para mostrar u ocultar si se debe de asociar un elemento a la placa o crear uno nuevo elemento */
  #bindTogglePlacaAddElement() {
    formsAddElement.inputs.placaRadioGroup.forEach((inputRadio) => {
      inputRadio.addEventListener('change', (e) => {
        const isToggle = e.target.id === 'selectPlaca';

        viewPlacaInputs(isToggle, {
          contentPlaca: formsAddElement.divs.contentPlaca,
          inputPlaca: formsAddElement.divs.contentInputPlaca,
          inputSerie: formsAddElement.divs.contentInputSerie,
          tablePlaca: formsAddElement.divs.tablePlaca,
          selectPlaca: formsAddElement.divs.selectPlacaRadioClass,
          placaAssocContent: formsAddElement.divs.mainDivPlacaAssoc,
          searchPlaca: formsAddElement.inputs.searchPlaca,
          serialPlacaAssoc: formsAddElement.inputs.serialPlacaAssoc,
          elmPlaca: formsAddElement.inputs.inputPlaca,
          elmSerie: formsAddElement.inputs.inputSerie,
          tbodyPlacaResult: formsAddElement.tables.tbodyPlacaResult,
          tHeaderPlacaResult: formsAddElement.tables.tHeaderPlacaResult,
          tfooterPlacaResult: formsAddElement.tables.tFooterPlacaResult,
        });
      });
    });
  }

  /** Visualizar u ocultar el tipo de elemento a elegir en el formulario de crear elemento */
  #bindToggleTpElemento() {
    formsAddElement.inputs.tpElementoGroup.forEach((tpElement) => {
      tpElement.addEventListener('change', (e) => {
        // si es devolutivo es true, en caso contrario, false.
        const flagToggle = e.target.id === 'devolutivoCheckbox' ? true : false;
        viewTpElementoInputs(flagToggle, {
          checkboxTpElemento: formsAddElement.divs.mainDivcheckboxTpElemento,
          undMedida: formsAddElement.inputs.undMedida,
          inputCantidad: formsAddElement.inputs.inputCantidad,
        });
      });
    });
  }

  /** Buscar posibles coincidencias en las placas EN EL FORMULARIO CREAR ELEMENTO */
  #bindSearchPlaca() {
    formsAddElement.inputs.searchPlaca.addEventListener(
      'input',
      debounce(async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const placaValue = e.target.value.trim();
        const placaKey = e.target.name;

        // si esta vacio, limpiar la tabla y retornar
        if (!placaValue) {
          this.#currentSearchPlaca = {};
          formsAddElement.tables.tbodyPlacaResult.innerHTML = '';
          formsAddElement.tables.tFooterPlacaResult.innerHTML = '';
          return;
        }

        // Antes de ejecutar la solicitud, validamos el tipo de dato.
        if (!Validator.validateRule({ value: placaValue, rule: 'placa' })) {
          initAlert(
            'Solo se permiten 15 caracteres como maximo y no se permiten letras.',
            'warning'
          );
          e.target.value = '';
          return;
        }

        this.#currentSearchPlaca = {
          [placaKey]: placaValue,
          pagina: 1,
        };
        this.#renderSearchPlaca(this.#currentSearchPlaca);
      }, 500)
    );
  }

  /** Funcionalidad para implementar los eventos change de la funcionada Crear elemento */
  #bindChangeListeners() {
    formsAddElement.inputs.inputCantidad.addEventListener('change', (e) => {
      e.stopPropagation();
      let cantidad = e.target.value;

      if (!Validator.validateRule({ value: cantidad, rule: 'cantidad' })) {
        initAlert('Cantidad digitada no permitida', 'warning');
        e.target.value = '';
        return;
      }
    });

    formsAddElement.inputs.inputSerie.addEventListener('change', (e) => {
      e.stopPropagation();
      let serie = e.target.value;

      if (!Validator.validateRule({ value: serie, rule: 'serie' })) {
        initAlert(
          'Solo esta permitido el caracter (-) en este campo, ejemplo: 123456-n',
          'warning'
        );
        e.target.value = '';
        return;
      }
    });

    formsAddElement.inputs.inputPlaca.addEventListener('change', (e) => {
      e.stopPropagation();
      let placa = e.target.value;

      if (!Validator.validateRule({ value: placa, rule: 'placa' })) {
        initAlert('Solo se permiten 15 caracteres como máximo y no se permiten letras.', 'warning');
        e.target.value = '';
        return;
      }
    });
  }

  /**
   * Funcionalidad para renderizar las posibles coincidencias encontradas con relacion a la placa para asociar.
   *
   * @async
   * @param {{}} [dataSearchPlaca={}]
   * @returns {*}
   */
  async #renderSearchPlaca(dataSearchPlaca = {}) {
    const responseResultSearchPlaca = await this.#Api.searchPlaca(dataSearchPlaca);
    if (Object.values(responseResultSearchPlaca.data.data).length === 0) {
      formsAddElement.tables.tbodyPlacaResult.textContent = 'No hay coincidencias encontradas';
      formsAddElement.tables.tFooterPlacaResult.textContent = '';
      return;
    }
    const buttonsAssoc = {
      btnAssocPlaca: {
        value: (row, button) => {
          button.setAttribute('type', 'button');
          button.setAttribute('data-id', `${row.elm_placa}`);
          button.setAttribute('class', 'btnSearchPlaca');
          let iconStatus = null;
          let propertiesButton = null;
          propertiesButton = { btn: 'btn', waves: 'waves-green', green: 'green' };
          iconStatus = createI('delete_forever');
          addClassItem(button, propertiesButton);
          button.appendChild(iconStatus);
        },
        key: 'btnAssocPlaca',
        action: (idRow, elm_placa) => this.#assocPlaca(idRow, elm_placa),
      },
    };
    this.#Render.renderData({
      bodyTbl: formsAddElement.tables.tbodyPlacaResult,
      headerTable: formsAddElement.tables.tHeaderPlacaResult,
      data: responseResultSearchPlaca.data.data,
      buttons: buttonsAssoc,
    });

    const dataPaginate = {
      totalRegistros: responseResultSearchPlaca.data.totalRegistros,
      paginaActual: responseResultSearchPlaca.data.paginaActual,
      cantidadPaginas: responseResultSearchPlaca.data.cantidadPaginas,
    };

    // antes de renderizar la pagina, debemos de limpiar el objeto de la paginacion
    this.#dataPaginate = {};
    this.#Render.renderPaginate(dataPaginate, formsAddElement.tables.tFooterPlacaResult);
  }

  /** evento para ejecutar la paginacion, la llamamos en initBinds una sola vez */
  #bindPaginateSearchPlaca() {
    this.#Render.executePaginate(
      formsAddElement.tables.tFooterPlacaResult,
      async (pageParams = {}) => {
        this.#currentSearchPlaca = {
          ...this.#currentSearchPlaca,
          ...pageParams,
        };
        await this.#renderSearchPlaca(this.#currentSearchPlaca);
      }
    );
  }

  /**Asociamos la placa al serial previamente al seleccionar la placa que se debe de asociar. */
  async #assocPlaca(id, elm_placa) {
    try {
      const responseAssocPlaca = await this.#Api.setSerial(elm_placa);
      // asignar el valor al input de la serie. y a la placa para completar
      formsAddElement.inputs.serialPlacaAssoc.value = responseAssocPlaca.data['elm_placa'];
      formsAddElement.inputs.searchPlaca.value = elm_placa['elm_placa']; //elm_placa es un objeto
    } catch (error) {
      initAlert(error.message);
      return;
    }
  }

  /** Abrir y cerrar el modal de crear elemento */
  #bindsCloseOpenModalAddElement() {
    // button de accion para desplegar el modal de crear elemento nuevo.
    buttons.btnAddElement.addEventListener('click', (f) => {
      openModal(modals.addElement);
    });

    closeModal(modals.addElement, buttons.btnCloseModalAddElement, () => {
      this.#currentSearchPlaca = {};
      this.#resetProperties(); //Eliminamos los botones de la clase render cuando cerremos el modal para evitar que se rendericen en la tabla principal de elementos
      resetFormAddElement(modals.addElement);
    });
  }

  // cerrar el modal de cambiar elemento
  #bindCloseModalChangeStatus() {
    closeModal(modals.changeStatus, buttons.btnCloseModalChangeStatus, () => {});
  }

  // BOTONES DE ACCIONES DEL SISTEMA

  /** Mostrar informacion del elemento */
  #showInfo(id, row) {
    console.log(id, row);
  }

  /** Editar elemento */
  #editElement(id, row) {
    console.log(id, row);
  }

  /** Cambiar estado del elemento */
  #changeStatusElement(id, fullRow) {
    let codigoElemento = fullRow.codigoElemento;
    formChangeStatus.inputs.codigoElementoHidden.value = codigoElemento;
    // abrir el modal y renderizar los selectores.
    this.#renderSelectFromChangeStatus();
    openModal(modals.changeStatus);
    // enviar formulario
  }

  /** Eliminar de la base de datos */
  #deleteElement(id, fullRow) {
    console.log(id, fullRow);
  }

  /**
   * Agregar existencias para los elementos consumibles
   *
   * @param {*} id
   * @param {*} fullRow
   */
  #createOrder(id, fullRow) {
    console.log(id, fullRow);
  }

  // FIN BOTONES DE ACCIONES DEL SISTEMA

  /** Crear elemento */
  #submitFormAddElement() {
    // Enviar datos del formulario.
    formsAddElement.formulario.addEventListener('submit', async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const formElements = new FormData(e.target);
      const dataObj = Object.fromEntries(formElements.entries());
      delete dataObj.placaRadio; //Eliminamos la propiedad radio button que permite seleccionar si es asociar placa o nueva placa

      // Validar si la opción asociar placa o nueva placa ha sido seleccionado.
      if (!validateValueChecked(formsAddElement.inputs.placaRadioGroup)) {
        initAlert('Debe seleccionar una opción de asociar placa o elemento con placa.', 'warning');
        return;
      }

      // Validar si la opción tipo de elemento este seleccionada.
      if (!validateValueChecked(formsAddElement.inputs.tpElementoGroup)) {
        initAlert('El tipo de elemento debe ser seleccionado', 'warning');
        return;
      }

      if (
        !validateFormData({
          formData: formElements,
          optionalFields: fieldLabelsStore.inputsOptionals,
          mapForm: fieldLabelsStore.inputs,
        })
      ) {
        return;
      }

      // Valido la disponibilidad y niego en caso de que el elemento ya este en la bd.
      const isDisponibleSerie = await this.#Api.isSerieAvailable({
        elm_serie: dataObj.elm_serie,
        isRegistrar: true,
      });
      if (!isDisponibleSerie.status) {
        initAlert(isDisponibleSerie.message, 'info');
        return;
      }

      mostrarConfirmacion(
        'Registrar elemento',
        '¿Estás seguro de registrar este elemento?',
        async (respuesta) => {
          try {
            if (!respuesta) return;
            //La respuesta puedo tranformarla en una función generica.
            const responseAddElement = await this.#storeAddElement(dataObj);

            if (!responseAddElement.status) {
              throw new Error(responseAddElement.message);
              return;
            }

            modals.addElement.style.display = 'none'; //ocultar modal
            resetFormAddElement(e.target);
            this.#resetProperties(); //limpiamos las propiedades de los botones de accion en caso de que se requieren un nuevo renderizado.
            this.render(this.#objSearch);
            initAlert(responseAddElement.message, 'success');
            return;
          } catch (error) {
            initAlert(`${error.message}`, 'error');
            return;
          }
        }
      );
    });
  }

  /** Cambiar el estado del elemento */
  #submitFormChangeStatus() {
    formChangeStatus.formulario.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const formData = new FormData(e.target);
      const dataForm = Object.fromEntries(formData);

      // validamos si esta vacio el objeto.
      if (Object.keys(dataForm).length === 0) {
        initAlert('datos vacios', 'info');
        return;
      }
      try {
        mostrarConfirmacion(
          'Cambiar el estado',
          '¿Esta seguro de cambiar el estado a este elemento?',
          async (response) => {
            if (!response) {
              initAlert('Proceso cancelado', 'info', toastOptions);
              return;
            }

            try {
              let responseInhabilitar = await this.#Api.changeStatus(dataForm);

              if (!responseInhabilitar.status) {
                initAlert(responseInhabilitar.message, 'error');
                return;
              }

              let messageData = responseInhabilitar.message;

              initAlert(messageData, 'success');
              modals.changeStatus.style.display = 'none';
              this.render();
              return;
            } catch (error) {
              initAlert(`${error.message}`, 'error');
              throw new Error('Error al ejecutar proceso' + error);
            }
          }
        );
      } catch (error) {
        initAlert(error.message, 'error');
        return;
      }
    });
  }

  /** Funcion auxiliar para enviar los datos a la api para su respectiva creacion de elemento */
  async #storeAddElement(dataOjb = {}) {
    try {
      const responseAddElement = await this.#Api.createElement(dataOjb);
      if (!responseAddElement.status) throw new Error(responseAddElement.message);
      return {
        status: true,
        message: responseAddElement.message,
      };
    } catch (error) {
      return {
        status: false,
        message: error.message,
      };
    }
  }

  /** Limpieza de las propiedades de los botones establecidos, esto para que no se rendericen en el lugar incorrecto */
  #resetProperties() {
    this.#Render.objBotones = {}; //accedemos a la propiedad de la clase render, esta propiedad es una propiedad privada de la clase, usamos el setter para limpiar los botones.
    // this.#Render.objRenderData = {};
  }

  set objSearch(data) {
    this.#objSearch = data;
  }

  set dataPaginate(data) {
    this.#dataPaginate = data;
  }

  get objSearch() {
    return this.#objSearch;
  }

  get dataPaginate() {
    return this.#dataPaginate;
  }

  set currentSearchPlaca(searchPlaca) {
    this.#currentSearchPlaca = searchPlaca;
  }

  get currentSearchPlaca() {
    return this.#currentSearchPlaca;
  }
}
