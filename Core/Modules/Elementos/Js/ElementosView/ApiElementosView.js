import { HttpData, METHOD } from '../../../../../public/assets/js/utils/index.js';
import { urlModulo } from './SelectorsElementosView.js';
export class ApiElementosView {
  #httpd;
  constructor() {
    this.#httpd = new HttpData();
  }

  async getAreas() {
    try {
      let AreasUrl = 'dashboard.php?modulo=Areas&controlador=ServicesAreas&function=';
      const AreasData = await this.#httpd.getData(`${AreasUrl}getAreas`, METHOD.GET, {});
      return AreasData;
    } catch (error) {
      return error;
    }
  }

  async getMarcas() {
    try {
      let marcasUrl = 'dashboard.php?modulo=Marcas&controlador=ServicesMarcas&function=';
      const MarcasData = await this.#httpd.getData(`${marcasUrl}getMarcas`, METHOD.GET, {});
      return MarcasData;
    } catch (error) {
      return error;
    }
  }

  async getCategorias() {
    try {
      let categoriasUrl =
        'dashboard.php?modulo=Categorias&controlador=ServicesCategorias&function=';
      const MarcasData = await this.#httpd.getData(
        `${categoriasUrl}getCategoriasEndpoint`,
        METHOD.GET,
        {}
      );
      return MarcasData;
    } catch (error) {
      return error;
    }
  }

  /**
   * obtener elementos paginados
   *
   * @async
   * @param {{}} [search={}]
   * @returns {unknown}
   */
  async getElementos(search = {}) {
    try {
      const responseData = await this.#httpd.getData(`${urlModulo}getData`, METHOD.GET, search);
      return responseData;
    } catch (error) {
      return error.message;
    }
  }

  /**
   * Busca posibles coincidencias en la placa con el fin de renderizar el dato para asociar al campo serie
   *
   * @async
   * @param {{}} [placa={}]
   * @returns {unknown}
   */
  async searchPlaca(placa = {}) {
    if (!placa) return;
    try {
      const responseSearchPlaca = await this.#httpd.getData(
        `${urlModulo}searchPlaca`,
        METHOD.GET,
        placa
      );

      return responseSearchPlaca;
    } catch (error) {
      return error.message;
    }
  }

  async setSerial(placa = '') {
    try {
      if (!placa) return;
      const response = await this.#httpd.sendData(`${urlModulo}setSerial`, METHOD.POST, placa);
      return response;
    } catch (error) {}
  }
}
