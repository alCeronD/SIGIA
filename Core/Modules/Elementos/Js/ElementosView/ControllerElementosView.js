import {
  InitComponents,
  METHOD,
  Render,
  StorageHelper,
  debounce,
} from '../../../../../public/assets/js/utils/index.js';
import { ApiElementosView } from './ApiElementosView.js';
import { setEstadoFiltro } from './FunctionsElementosView.js';
import {
  estadoFiltros,
  filtroTipo,
  formsAddElement,
  inputBusqueda,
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
  #Marcas = {};
  #objSearch = {}; //objeto para guardar propiedades acerca de los filtros de busqueda.
  #dataPaginate = {};
  constructor() {
    this.init();
  }

  // inicializar los datos con dependencias.
  async init() {
    await this.loadDependencies();
    this.render();
    this.#renderSelectsFromAddElement();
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
      const responseData = await this.#Render.getData(
        `${urlModulo}getData`,
        METHOD.GET,
        this.#objSearch
      );

      // asignamos las propiedades de la paginacion al objeto
      let dataPaginate = {};
      dataPaginate = {
        totalRegistros: responseData.data.totalRegistros,
        paginaActual: responseData.data.paginaActual,
        cantidadPaginas: responseData.data.cantidadPaginas,
      };

      this.#Render.renderData({
        bodyTbl: tableElements.tbody,
        headerTable: tableElements.header,
        data: responseData.data.data,
      });
      this.#dataPaginate = dataPaginate;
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
      textLabel: 'Departamento asociado',
      textOption: 'Seleccione una opcion',
      name: 'areas',
    });

    this.#Render.renderSelects({
      container: formsAddElement.divs.categorias,
      data: categoriasFormateada,
      textLabel: 'Categoria asociada',
      textOption: 'Seleccione una opcion',
      name: 'categorias',
    });

    this.#Render.renderSelects({
      container: formsAddElement.divs.marcas,
      data: marcasFormateada,
      textLabel: 'Marca del elemento',
      textOption: 'Seleccione una opcion',
      name: 'marcas',
    });

    InitComponents.initSelect();
  }

  // funcionalidad para dar inicio a los listeners
  #initBinds() {
    this.#bindSearchElement();
    this.#bindFilterElement();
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

      // const selectedOption = e.target.options[e.target.selectedIndex].value.toLowerCase();
      const selectedOption = e.target.options[e.target.selectedIndex].label.toLowerCase();
      if ([typeElements.dev, typeElements.consu].includes(selectedOption)) {
        setEstadoFiltro('tipo', selectedOption, estadoFiltros);
      } else {
        setEstadoFiltro('tipo', typeElements.all, estadoFiltros);
      }
      this.render(estadoFiltros);
    });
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
}
