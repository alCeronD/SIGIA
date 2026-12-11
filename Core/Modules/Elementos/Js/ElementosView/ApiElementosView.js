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

  async getEstados() {
    try {
      let estadosUrl =
        'dashboard.php?modulo=Elementos&controlador=ServicesEstadosElementos&function=';
      const responseEstados = this.#httpd.getData(`${estadosUrl}getData`, METHOD.GET);
      return responseEstados;
    } catch (error) {
      return error.message;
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

  /**
   * Establecemos el serial nuevo del elemento
   *
   * @async
   * @param {string} [placa='']
   * @returns {unknown}
   */
  async setSerial(placa = '') {
    try {
      if (!placa) return;
      const response = await this.#httpd.sendData(`${urlModulo}setSerial`, METHOD.POST, placa);
      return response;
    } catch (error) {
      return error.message;
    }
  }

  async isSerieAvailable({ elm_serie = '', isRegistrar = false, codigo = '' } = {}) {
    let parameters = {};
    // Valido que el balor de registrar sea false
    parameters = { elm_serie, isRegistrar, codigo };

    if (typeof isRegistrar !== 'boolean') {
      // initAlert('Flag (bandera) definida incorrectamente', 'error');
      return {
        status: false,
        message: 'Flag (bandera) definida incorrectamente',
      };
    }

    if (!isRegistrar) {
      parameters = {
        ...parameters,
        codigo,
      };
    }

    if (!elm_serie) {
      return {
        status: false,
        message: 'Serie incorrecta',
      };
    }

    const response = await this.#httpd.sendData(
      `${urlModulo}isSerieAvailable`,
      METHOD.POST,
      parameters
    );

    if (response.status === 204) {
      return {
        status: true,
        message: 'Disponible para su creacion',
      };
    }
    // Serie existe, es decir, no disponible para su creación.
    if (!response.status) {
      return {
        status: false,
        message: response.data.message,
      };
    }

    // Retornamos en esta sección false para esperar que siempre lo falle, es decir, no disponible para su creación.
    return {
      status: false,
      message: 'LLego aca',
    };
  }

  async createElement(objData) {
    try {
      const responseStore = await this.#httpd.sendData(`${urlModulo}store`, METHOD.POST, objData);
      if (!responseStore.status) throw new Error(responseStore.message);

      return {
        status: true,
        message: responseStore.message,
      };
    } catch (error) {
      return {
        status: false,
        message: error.message,
      };
    }
  }

  async changeStatus(objData) {
    try {
      const responseChangeStatus = await this.#httpd.sendData(
        `${urlModulo}changeStatus`,
        METHOD.PUT,
        objData
      );

      return {
        status: responseChangeStatus.status,
        message: responseChangeStatus.message,
      };
    } catch (error) {
      return error.message;
    }
  }
}
