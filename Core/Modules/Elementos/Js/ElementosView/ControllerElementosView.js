import { METHOD, Render, debounce } from '../../../../../public/assets/js/utils/index.js';
import { ApiElementosView } from './ApiElementosView.js';
import {
  filtroTipo,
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
  }

  // cargar datos
  async loadDependencies() {
    try {
      this.#Areas = await this.#Api.getAreas();
      this.#Marcas = await this.#Api.getMarcas();
      this.#Categorias = await this.#Api.getCategorias();
    } catch (error) {
      // devolver un mensaje de error en los datos.
      console.error('Error cargando dependencias:', error);
    }
  }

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

  paginate() {
    this.#Render.executePaginate(tableElements.footer, (pageParams = {}) =>
      this.render({ ...this.#objSearch, ...pageParams })
    );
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
