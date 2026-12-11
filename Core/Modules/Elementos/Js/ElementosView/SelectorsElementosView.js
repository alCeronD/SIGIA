// selectores de la vista de elementos registrados en el sistema

/**
 * Tipo de elementos del modulo
 *
 * @type {{ dev: string; consu: string; all: string; }}
 */
export const typeElements = {
  dev: 'devolutivo',
  consu: 'consumible',
  all: 'all',
};

/**
 * Objeto con los valores para buscar elementos
 *
 * @type {{ tipo: tipo Del elemento; busqueda: nombre, placa o serie del elemento; page: pagina actual; }}
 */
export const estadoFiltros = {
  tipo: typeElements.all,
  busqueda: '',
  pagina: 1,
};

// Mapeo de elementos del formulario registrar.
export const fieldLabelsStore = {
  inputs: {
    elm_placa: 'Placa',
    elm_serie: 'Serie',
    elm_nombre: 'Nombre del elemento',
    elm_uni_medida: 'Unidad de medida',
    elm_existencia: 'Existencia',
    elm_observacion: 'Observaciones',
    elm_sugerencia: 'Sugerencias',
    elm_area_cod: 'Departamento',
    elm_ma_cod: 'Marca',
    elm_categoria: 'Categoria',
  },
  inputsOptionals: ['elm_sugerencia', 'elm_observacion'],
};

// Mapeo de elementos del formulario editar.
export const fieldLabelsSave = {
  inputs: {
    elm_cod: 'Código del elemento',
    elm_serie: 'Serie',
    elm_nombre: 'Nombre del elemento',
    elm_area_cod: 'Departamento',
    elm_ma_cod: 'Marca',
    elm_categoria: 'Categoria',
    elm_cod_tp_elemento: 'Tipo de elemento',
    elm_existencia: 'Existencia',
    elm_observacion: 'Observación',
    elm_sugerencia: 'Sugerencia',
  },
  inputsOptionals: ['elm_observacion', 'elm_sugerencia', 'descripcion_movimiento', 'elm_cod'],
};

export const urlModulo = 'dashboard.php?modulo=Elementos&controlador=Elementos&function=';
export const urlModuloService =
  'dashboard.php?modulo=Elementos&controlador=ServicesElementos&function=';
export const inputBusqueda = document.querySelector('#inputBusqueda'); // input de busqueda de elemento
export const filtroTipo = document.querySelector('.filtroTipo'); //Selector tipo de elemento, como es con materialize, me captura el selector pero con clase, no con id.
export const tipoElementoSelect = document.querySelector('#tipoElementoSelect');

export const tableElements = {
  table: document.querySelector('#tableElements'),
  header: document.querySelector('#theaderElements'),
  tbody: document.querySelector('#tbodyElements'),
  footer: document.querySelector('#tfootElements'),
};

export const buttons = {
  get btnAddElement() {
    return document.querySelector('#btnAddElement'); // boton de agregar elemento
  },
  get btnCloseModalAddElement() {
    return document.querySelector('#cerrarModalRegistrar');
  },
  get btnCloseModalChangeStatus() {
    return document.querySelector('#cerrarModalChangeStatus');
  },
};

export const closeButtons = {
  get cerrarModalBtn() {
    return document.querySelector('#cerrarModalRegistrar'); // cerrar modal del registrar elemento
  },
};
export const formsAddElement = {
  get formulario() {
    return document.querySelector('#addElementForm');
  },
  inputs: {
    get placaRadioGroup() {
      return document.querySelectorAll('input[name="placaRadio"]'); // radio button con el name placa radio para determinar si el usuario eligio "placa nueva" o "asociar placa", este name esta en el selector selectPlacaRadio y selectNuevaPlacaRadio
    },
    get selectPlacaRadio() {
      return document.querySelector('#selectPlaca'); //id del radio para ASOCIAR UNA PLACA NUEVA
    },
    get selectNuevaPlacaRadio() {
      return document.querySelector('#nuevaPlaca'); //ids del radio button para CREAR UNA NUEVA PLACA
    },
    get inputPlaca() {
      return document.querySelector('#elm_placa');
    },
    get inputSerie() {
      return document.querySelector('#elm_serie');
    },

    get placaAssocContent() {
      return document.querySelector('.placaAssocContent');
    },

    get searchPlaca() {
      return document.querySelector('#searchPlaca'); //input para buscar la placa a asociar
    },
    get respuestaPlaca() {
      return document.querySelector('#respuestaPlaca');
    },
    get serialPlacaAssoc() {
      return document.querySelector('#serialPlacaAssoc');
    },
    get nombreElemento() {
      return document.querySelector('#elm_nombre');
    },
    get selectAreas() {
      return document.querySelector('#selectAreas');
    },
    get selectAreaHidden() {
      return document.querySelector('#selectAreaHidden');
    },
    get selectCategorias() {
      return document.querySelector('#selectCategorias');
    },
    get selectCategoriasHidden() {
      return document.querySelector('#selectCategoriasHidden');
    },
    get selectMarcas() {
      return document.querySelector('#selectMarcas');
    },
    get selectMarcaHidden() {
      return document.querySelector('#selectMarcaHidden');
    },

    get devolutivoCheckbox() {
      return document.querySelector('#devolutivoCheckbox');
    },
    get consumibleCheckbox() {
      return document.querySelector('#consumibleCheckbox');
    },
    get tpElementoGroup() {
      return document.querySelectorAll('input[name="elm_cod_tp_elemento"]');
    },
    get undMedida() {
      return document.querySelector('#undMedida');
    },
    get inputCantidad() {
      return document.querySelector('#inputCantidad');
    },

    get observacionInput() {
      return document.querySelector('#observacionInput');
    },
    get sugerenciaInput() {
      return document.querySelector('#sugerenciaInput');
    },

    get submitButton() {
      return document.querySelector('#addElementForm button[type="submit"]');
    },
  },
  divs: {
    get areas() {
      return document.querySelector('.areas');
    },
    get marcas() {
      return document.querySelector('.marcas');
    },
    get categorias() {
      return document.querySelector('.categorias');
    },
    get selectPlacaRadioClass() {
      return document.querySelector('.selectPlaca'); //div que tiene el contenedor para asociar las placas
    },
    get tablePlaca() {
      return document.querySelector('.tableResult'); // tabla en donde se visualizan las placas disponibles para asociar al elemento a crear.
    },

    get mainDivPlacaAssoc() {
      return document.querySelector('.placaAssocContent'); //div que contiene internamente a selectPlacaRadio y contentPlacaAssoc
    },
    get mainDivcheckboxTpElemento() {
      return document.querySelector('.checkboxTpElemento');
    },
    get contentPlaca() {
      return document.querySelector('.contentPlaca');
    },
    get contentInputPlaca() {
      return document.querySelector('.inputPlaca'); // div hijo que hace parte de .contentPlaca
    },
    get contentInputSerie() {
      return document.querySelector('.inputSerie');
    },
  },
  tables: {
    get tbodyPlacaResult() {
      return document.querySelector('#tbodyPlacaResult'); //body de la tabla para renderizar el resultado de las placas disponibles a asociar para crear el elemento.
    },
    get tablePlaca() {
      return document.querySelector('#tablePlaca');
    },
    get tbodyPlacaResult() {
      return document.querySelector('#tbodyPlacaResult');
    },
    get tHeaderPlacaResult() {
      return document.querySelector('#tHeaderPlacaResult');
    },
    get tFooterPlacaResult() {
      return document.querySelector('#tFooterPlacaResult');
    },
  },
};

export const formChangeStatus = {
  get formulario() {
    return document.querySelector('#changeStatusForm');
  },
  divs: {
    get estados() {
      return document.querySelector('.estados');
    },
  },
  inputs: {
    get codigoElementoHidden() {
      return document.querySelector('#elm_cod');
    },
  },
};

export const formEditElement = {};

export const modals = {
  get addElement() {
    return document.querySelector('#addElementModal');
  },
  get changeStatus() {
    return document.querySelector('#modalChangeStatus');
  },
};
