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
  constructor() {
    this.init();
  }

  // inicializar los datos con dependencias.
  async init() {
    await this.loadDependencies();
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

  async getDataElements(search = {}) {
    try {
      const responseData = await this.#Render.getData(`${urlModulo}getData`, METHOD.GET, search);
      console.log(responseData);
    } catch (error) {
      console.error(error.message);
    }
  }

  set objSearch(data) {
    this.#objSearch = data;
  }

  objSearch() {
    return this.#objSearch;
  }
}
