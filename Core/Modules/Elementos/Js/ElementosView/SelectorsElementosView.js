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
export const fieldLabels = {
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
};

// Mapeo de elementos del formulario editar.
export const fieldLabelsEditar = {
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
};

// Keys de los campos opcionales del formulario de editar.
export const opcionalFielLabelsEditar = [
  'elm_observacion',
  'elm_sugerencia',
  'descripcion_movimiento',
  'elm_cod',
];

// Keys de los campos opcionales del formulario de registrar
export const opcionalFielLabelsRegistrar = [
  'elm_observacion',
  'elm_sugerencia',
  'elm_categoria',
  'elm_ma_cod',
];

export const urlModulo = 'dashboard.php?modulo=Elementos&controlador=Elementos&function=';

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
    get nuevaPlacaRadio() {
      return document.querySelectorAll('input[name="placaRadio"]');
    },
    get selectPlacaRadio() {
      return document.querySelector('#selectPlaca');
    },
    get placaRadioGroup() {
      return document.querySelectorAll('input[name="placaRadio"]');
    },
    get contentPlaca() {
      return document.querySelector('.contentPlaca');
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
      return document.querySelector('#searchPlaca');
    },
    get respuestaPlaca() {
      return document.querySelector('#respuestaPlaca');
    },
    get serialPlacaAssoc() {
      return document.querySelector('#serialPlacaAssoc');
    },
    get tablePlaca() {
      return document.querySelector('#tablePlaca');
    },
    get tbodyPlacaResult() {
      return document.querySelector('#tbodyPlacaResult');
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
      return document.querySelector('#selectMarca');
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

    get checkboxTpElemento() {
      return document.querySelector('.checkboxTpElemento');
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
  },
};

export const formEditElement = {};

export const modals = {
  get addElement() {
    return document.querySelector('#addElementModal');
  },
};
