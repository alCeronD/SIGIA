<?php

use function PHPUnit\Framework\throwException;

require_once __DIR__ . '/../../../Helpers/Const.php';
require_once __DIR__ . '/../../../Helpers/Autoload.php';
require_once __DIR__ . '/../Const/ElementosConst.php';


class ElementosController implements CrudInterface
{
    private ElementosModel $Elementos;
    // private mysqli $conn;
    private ValidateData $dataValidate;
    // private Regex $regex;

    public function __construct()
    {
        $this->Elementos = new ElementosModel();
        $this->dataValidate = new ValidateData();
        // $this->regex = new Regex();
    }
    /**
     * Funcionalidad para extraer los elementos del sistema y visualizarlos en la vista principal de elementos, se realiza paginado y con o sin filtros, tambien aplica el metodo de busqueda.
     *
     * @return void
     */
    public function getData()
    {
        try {
            header(CONTENT_TYPE);
            $busqueda =  isset($_GET['busqueda']) ? (string) trim($_GET['busqueda']) : '';
            $tipo =  isset($_GET['tipo']) ? (string) trim($_GET['tipo']) : '';
            $page =  isset($_GET['pagina']) ? (int) trim($_GET['pagina']) : 1;
            $limit = (isset($_GET[CR_WORD_LIMIT])) ? (int) $_GET[CR_WORD_LIMIT] : LIMIT;

            if (empty($page)) $page = 1;
            if (empty($tipo)) $tipo = 'all';

            // 1-extraigo cantidad de registros.
            $this->Elementos->getCount();

            $dataPrepare[CR_DATA] = [];

            if (!empty($busqueda)) {
                $dataPrepare[CR_DATA]['elm_nombre'] = "%{$busqueda}%";
                $dataPrepare[CR_DATA]['elm_serie'] = "%{$busqueda}%";
                $dataPrepare[CR_DATA]['elm_placa'] = "%{$busqueda}%";
                // criterios de la consulta para traer la cantidad de registos disponibles.
                if ($tipo === 'all') {
                    // continuamos construyendo la consulta basado en los filtros
                    $this->Elementos->where(function ($query) use ($busqueda) {
                        $query->orWhere(["elm_nombre", "LIKE", "{$busqueda}"])
                            ->orWhere(["elm_serie", "LIKE", "{$busqueda}"])
                            ->orWhere(["elm_placa", "LIKE", "{$busqueda}"]);
                    });
                } else {
                    // si es consumible o devolutivo
                    $newType =  ($tipo === 'devolutivo') ? 1 : 2;
                    $dataPrepare[CR_DATA]['elm_cod_tp_elemento'] = "{$newType}";
                    // guardamos el nuevo campo de filtro
                    $this->Elementos->where(function ($query) use ($newType) {
                        $query->orWhere(["elm_nombre", "LIKE", "{$newType}"])
                            ->orWhere(["elm_serie", "LIKE", "{$newType}"])
                            ->orWhere(["elm_placa", "LIKE", "{$newType}"]);
                    })->where(['elm_cod_tp_elemento', "=", "{$newType}"]);
                }
            } else {
                if ($tipo === 'consumible' || $tipo === 'devolutivo') {
                    $newType = ($tipo === 'devolutivo') ? 1 : 2;
                    // guardamos el nuevo campo de filtro
                    $dataPrepare[CR_DATA]['elm_cod_tp_elemento'] = "{$newType}";
                    $this->Elementos->where(['elm_cod_tp_elemento', "=", "{$newType}"]);
                }
            }

            $elm = $this->Elementos->prepareSql($dataPrepare)->get()['rowCounts'];
            // ejecutamos paginacion
            $resultPaginate = UtilsFunctions::executePaginate($elm, $limit, $page);


            // data prepare para ejecutar la consulta
            $dataSql[CR_DATA] = [
                CR_WORD_LIMIT           => $limit,
                CR_OFFSET => (int) $resultPaginate[CR_OFFSET]
            ];

            // columnas a extraer
            $selectElements = [
                'e.elm_cod AS codigoElemento',
                'e.elm_placa AS placa',
                'e.elm_serie AS serie',
                'e.elm_nombre AS nombreElemento',
                'e.elm_existencia AS cantidad',
                'e.elm_sugerencia AS sugerenciaIngresada',
                'e.elm_observacion AS observacionElemento',
                'e.created_at AS fechaRegistro',
                'e.elm_ma_cod AS codMarca',
                'ar.ar_nombre AS nombreArea',
                'ar.ar_cod as codArea',
                'tpE.tp_el_cod AS codTipoElemento',
                'tpE.tp_el_nombre AS tipoElemento',
                'tpE.tp_el_nombre AS nombreTipoElemento',
                'es_e.est_el_cod  AS codEstadoElemento',
                'es_e.est_nombre AS estadoElemento',
                'tpU.nombre_tp_uni AS nombreUnidad',
                'tpU.cod_tp_uni AS codUnidadMedida'
            ];
            // traer TODOS LOS ELEMENTOS basado en los filtros, dando prioridad a la tabla izquierda, es decir, la tabla ELEMENTOS.
            $elementos = $this->Elementos
                ->select($selectElements)
                ->from('elementos e')
                ->leftJoin('areas ar', 'ar.ar_cod', '=', 'e.elm_area_cod')
                ->leftJoin('tipo_elemento tpE', 'tpE.tp_el_cod', '=', 'e.elm_cod_tp_elemento')
                ->leftJoin('tipo_unidad tpU', 'tpU.cod_tp_uni', '=', 'e.elm_uni_medida')
                ->leftJoin('estados_elementos es_e', 'es_e.est_el_cod', '=', 'e.elm_cod_estado');

            // validamos si el campo busqueda tiene informacion, significa que debe de ser una consulta con parametros Like
            if (!empty($busqueda)) {
                $dataSql[CR_DATA]['elm_serie'] = "%{$busqueda}%";
                $dataSql[CR_DATA]['elm_nombre'] = "%{$busqueda}%";
                $dataSql[CR_DATA]['elm_placa'] = "%{$busqueda}%";

                // busqueda con filtros
                $this->Elementos->where(function ($query) use ($busqueda) {
                    $query->orWhere(["elm_nombre", "LIKE", "{$busqueda}"])
                        ->orWhere(["elm_serie", "LIKE", "{$busqueda}"])
                        ->orWhere(["elm_placa", "LIKE", "{$busqueda}"]);
                });
                if ($tipo === 'all') {
                    $this->Elementos->orderBy('e.elm_cod', 'ASC')
                        ->limit()
                        ->offset();
                } else {
                    $typeElement = $tipo === 'devolutivo' ? 1 : 2;
                    $dataSql[CR_DATA]['tpE_tp_el_cod'] = $typeElement; //Guardamos el valor para bindear el valor con la consulta
                    $this->Elementos->where(['tpE.tp_el_cod', '=', "{$typeElement}"])
                        ->orderBy('e.elm_cod', 'ASC')
                        ->limit()
                        ->offset();
                }
            } else {

                if ($tipo === 'all') {
                    $this->Elementos
                        ->orderBy('e.elm_cod', 'ASC')
                        ->limit()
                        ->offset();
                } else {
                    // consumible o devolutivo
                    $typeElement = $tipo === 'consumible' ? 2 : 1;
                    $dataSql[CR_DATA]['tpE_tp_el_cod'] = $typeElement; //Guardamos el valor para bindear el valor con la consulta
                    $this->Elementos->where(['tpE.tp_el_cod', '=', "{$typeElement}"])
                        ->orderBy('e.elm_cod', 'ASC')
                        ->limit()
                        ->offset();
                }
            }

            // ejecutamos la consulta y devolvemos registros
            $elementos = $this->Elementos->prepareSql($dataSql)->get();

            if (empty($elementos)) {
                throw new Exception("No hay registros encontrados con la palabra '{$busqueda}'", HttpStatus::NOT_FOUND);
            }

            if (count($resultPaginate) > 0) {
                $mensaje = empty($busqueda) ? CR_REGISTROS : "Coincidencias encontradas con la palabra {$busqueda}";
                Response::responseRequest(HttpStatus::OK, true, $mensaje, [
                    CR_TOTAL_REGISTROS => $elm,
                    CR_PAGINA_ACTUAL => ($page > $resultPaginate[CR_TOTAL_PAGINAS]) ? $resultPaginate[CR_TOTAL_PAGINAS] : $page, //Aca devolvemos la pagina, pero cuando se borra el ultimo registro de una pagina estamos devolviendo la pagina que recibimos desde la peticion, cuando hacemos la paginacion, si la pagina ES MAYOR A LA CANTIDAD DE PAGINAS TOTALES, NO DEVOLVEMOS LA PAGINA RECIBIDA, SINO LA ULTIMA PAGINA. esto para poder renderizar de forma correcta la informacion.
                    CR_CANTIDAD_PAGINAS => $resultPaginate[CR_TOTAL_PAGINAS],
                    CR_DATA => $elementos
                ]);
            }
        } catch (\Throwable $th) {
            Response::responseRequest($th->getCode(), false, $th->getMessage());
        }
    }

    /**
     * Funcionalidad para buscar una placa con el fin de ASOCIAR PLACA A UN NUEVO ELEMENTO EN LA SECCION, CREAR ELEMENTO.
     *
     * @return void
     */
    public function searchPlaca()
    {
        try {
            header(CONTENT_TYPE);
            $searchPlaca = (!isset($_GET['elm_placa'])) ? "" : (int) $_GET['elm_placa'];
            $page = (!isset($_GET['pagina'])) ? 1 : (int) $_GET['pagina'];
            if (empty($searchPlaca)) throw new Exception("Parametro vacio", HttpStatus::BAD_REQUEST);

            // implementamos el % para encontrar posibles coincidencias.
            $countPlacasPrepare[CR_DATA] = [
                'elm_placa' => "{$searchPlaca}%"
            ];
            $countPlacas = $this->Elementos
                ->select(["COUNT(DISTINCT elm_placa)"])
                ->from()
                ->where(['elm_placa', 'LIKE', $searchPlaca])
                ->prepareSql($countPlacasPrepare)
                ->get();
            // datos de paginacion
            $dataPaginate = UtilsFunctions::executePaginate($countPlacas['rowCounts'], 3, $page);

            $countPlacasPrepare[CR_DATA]['limit'] = 3;
            $countPlacasPrepare[CR_DATA]['offset'] =  $dataPaginate[CR_OFFSET];

            // consulta
            $resultSearchPlaca = $this->Elementos->select(['DISTINCT elm_placa'])
                ->from()
                ->where(['elm_placa', 'LIKE', $searchPlaca])
                ->orderBy('elm_placa')
                ->limit()
                ->offset()
                ->prepareSql($countPlacasPrepare)
                ->get();


            if (count($countPlacas) > 0) {
                Response::responseRequest(HttpStatus::OK, true, "Registros", [
                    CR_TOTAL_REGISTROS => $countPlacas['rowCounts'],
                    CR_PAGINA_ACTUAL => ($page > $dataPaginate[CR_TOTAL_PAGINAS]) ? $dataPaginate[CR_TOTAL_PAGINAS] : $page, //Aca devolvemos la pagina, pero cuando se borra el ultimo registro de una pagina estamos devolviendo la pagina que recibimos desde la peticion, cuando hacemos la paginacion, si la pagina ES MAYOR A LA CANTIDAD DE PAGINAS TOTALES, NO DEVOLVEMOS LA PAGINA RECIBIDA, SINO LA ULTIMA PAGINA. esto para poder renderizar de forma correcta la informacion.
                    CR_CANTIDAD_PAGINAS => $dataPaginate[CR_TOTAL_PAGINAS],
                    CR_DATA => $resultSearchPlaca
                ]);
            }
        } catch (\Exception $th) {
            Response::responseRequest($th->getCode(), false, $th->getMessage());
        }
    }
    /**
     * Funcionalidad para establecer el numero de serie en un elemento a la hora de realizar el registro de un elemento nuevo.
     *
     * @return void
     */
    public function setSerial()
    {
        try {
            header(CONTENT_TYPE);
            $data = UtilsFunctions::returnGetDecode();
            if (empty($data)) throw new Exception("Dato requerido vacio", HttpStatus::NOT_FOUND);
            // validar existencia de la placa
            $dataPrepare[CR_DATA] = $data;
            $responsePlaca = $this->Elementos->select()
                ->from()
                ->where(['elm_placa', '=', $data['elm_placa']])
                ->prepareSql($dataPrepare)
                ->get();

            if (count($responsePlaca) === 0) throw new Exception("El numero de placa proporcionado no es correcto", HttpStatus::BAD_REQUEST);

            $consecutivo = count($responsePlaca) + 1;
            // aumentamos en 1 el consecutivo y creamos la nueva nomenclatura
            $newSerial['elm_placa'] = "{$data['elm_placa']}-{$consecutivo}";
            Response::responseRequest(HttpStatus::OK, true, "nuevo serial", $newSerial);
        } catch (\Exception $th) {
            Response::responseRequest($th->getCode(), false, $th->getMessage());
        }
    }
    public function save()
    {
        throw new \Exception('Not implemented');
    }
    public function delete()
    {
        throw new \Exception('Not implemented');
    }

    //agregar elemento a la bd.
    public function store()
    {
        try {

            header(CONTENT_TYPE);
            $data = UtilsFunctions::returnGetDecode();
            $data = UtilsFunctions::deleteSpace($data);
            $data['elm_cod_estado'] = 1; //estado disponible
            $dataPrepare[CR_DATA] = $data;
            $responseStore = $this->Elementos->insert($data)->prepareSql($dataPrepare)->get();
            if (!$responseStore[CR_STATUS]) {
                $dataResponse = DatabaseHandler::validateResponse($responseStore);
                Response::responseRequest($dataResponse[CR_CODE_RESPONSE], false, $dataResponse[CR_MESSAGE], []);
                return;
            }

            Response::responseRequest(HttpStatus::CREATED, true, ELM_MSG_CREATED);
        } catch (\Exception $th) {
            Response::responseRequest($th->getCode(), false, $th->getMessage());
        }
    }

    /**
     * Función para ejecutar el proceso de actualización del elemento.
     * @param array $data
     * @return void
     */
    public function editarElemento(array $data = [])
    {

        try {
            $obligatorios = ['elm_cod', 'elm_placa', 'elm_serie', 'elm_nombre', 'elm_area_cod', 'elm_ma_cod', 'elm_cod_tp_elemento'];

            $keysMensaje = [
                'elm_cod'            => "Código del elemento",
                'elm_placa'          => "Placa del elemento",
                'elm_serie'          => "Número de serie",
                'elm_nombre'         => "Nombre del elemento",
                'elm_area_cod'       => "Código del área",
                'elm_ma_cod'         => "Código de marca",
                'elm_cod_tp_elemento' => "Tipo de elemento"
            ];
            $result = $this->dataValidate->validarCampos($data, $obligatorios, $keysMensaje);

            if (!$result['status']) throw new Exception($result['message']);

            // Llamar al modelo para actualizar
            $exito = $this->modeloElemento->actualizarElemento($data);
            if (!$exito['status']) {
                Response::fail('error al procesar actualización', $exito);
            }
            Response::success('recurso actualizado con exito', $exito);
        } catch (Exception $e) {
            $result = [
                'status' => false,
                'message' => $e->getMessage(),
                'data' => []
            ];

            Response::fail($result['message'], $result);
        }
    }

    /**
     * Cambiar el estado del elemento
     * Pasos
     * 1 - traemos el estado actual del elemento.
     * 2 - validamos si el estado recibido es correcto
     * 3 - hacemos una consulta a la tabla estados de los elementos para validar si el estado actual existe en la tabla de la base de datos
     * 4 - cambiamos el estado con el valor recibido desde el cliente
     * @return void
     */
    public function changeStatus()
    {
        try {
            header(CONTENT_TYPE);
            $data = UtilsFunctions::returnGetDecode();
            $EstadosElementos = new EstadosElementosModel();

            if (empty($data['elm_cod'])) throw new Exception("Código del elemento no debe estar vacio");
            if (empty($data['elm_cod_estado'])) throw new Exception("Estado recibido incorrecto");

            $cod = null;
            $estadoElemento = null;
            if (isset($data['elm_cod']) && isset($data['elm_cod_estado'])) {
                $cod = (int) $data['elm_cod'];
                $estadoElemento = (int) $data['elm_cod_estado'];
            }

            $dataPrepare[CR_DATA] = [
                'elm_cod' => $data['elm_cod']
            ];
            # 1 - traer el estado actual del elemento
            $responseEstado = $this->Elementos->select(['elm_cod_estado', 'elm_cod'])
                ->from()
                ->where(['elm_cod', '=', $data['elm_cod']])
                ->prepareSql($dataPrepare)
                ->get();

            $estadoActual = $responseEstado[0]['elm_cod_estado'];

            #2 - valido si el estado enviado por el cliente y el que tenemos en la base de datos relacionado con el codigo del elemento es el mismo, asi no hacemos ningun update, solamente retornamos.
            if ($estadoElemento === $estadoActual) {
                throw new Exception("El estado enviado ya esta asociado al elemento", HttpStatus::OK);
            }

            $estados = $EstadosElementos->select(['est_el_cod', 'est_nombre'])
                ->from()
                ->prepareSql()
                ->get();
            // extraemos los ids de los estados
            $listadoDeEstados = array_column($estados, 'est_el_cod');

            # 3 - valido si el estado actual esta en el listado de los estados_elementos
            if (!in_array($estadoElemento, $listadoDeEstados)) {
                throw new Exception("El estado enviado no esta disponible en el sistema", HttpStatus::BAD_REQUEST);
            }

            # 3.1 - valido si el estado del elemento es "prestado" para asi validar que no es posible realizar la actualizacion del estado del elemento.
            $estadoPrestado = array_values(array_filter($estados, function ($es) {
                return isset($es['est_nombre']) && mb_strtolower(trim($es['est_nombre'])) === 'prestado';
            }));

            $estadoInhabilitado = array_values(array_filter($estados, function ($es) {
                return isset($es['est_nombre']) && mb_strtolower(trim($es['est_nombre'])) === 'inhabilitado';
            }));

            $estadoReservado = array_values(array_filter($estados, function ($es) {
                return isset($es['est_nombre']) && mb_strtolower(trim($es['est_nombre'])) === 'reservado';
            }));

            # 3.2 - VALIDAR Si el estado actual del elemento es prestado y lo vamos a inhabilitar, indicamos al usuario que no se puede inhabilitar el elemento hasta que este haya sido devuelto
            // si el estado actual es PRESTADO y el estado A CAMBIAR ES INHABILITAR entonces indicamos al usuario que no puedes inhabilitar un elemento que no esta en el almacen
            if ($estadoActual === $estadoPrestado[0]['est_el_cod'] && $estadoElemento === $estadoInhabilitado[0]['est_el_cod']) {
                throw new Exception("Este elemento no puede inhabilitarse hasta que haya sido devuelto al almácen", HttpStatus::BAD_REQUEST);
            }
            # 3.2 - validamos si el estado es RESERVADO, en caso de ser asi, notificar al usuario que no puede inhabilitarse
            if ($estadoActual === $estadoReservado[0]['est_el_cod'] && $estadoElemento === $estadoInhabilitado[0]['est_el_cod']) {
                throw new Exception("Este elemento no puede inhabilitarse hasta que su reserva haya sido procesada", HttpStatus::BAD_REQUEST);
            }

            # 4 - hacemos el cambio de estado
            $dataPrepare[CR_DATA]['elm_cod_estado'] = $data['elm_cod_estado'];
            $newStatus = $this->Elementos
                ->update($data)
                ->where(['elm_cod', '=', $cod])
                ->prepareSql($dataPrepare)
                ->get();

            if (!$newStatus[CR_STATUS]) {
                $errorDatabase = DatabaseHandler::validateResponse($newStatus);
                throw new Exception($errorDatabase[CR_MESSAGE], $errorDatabase[CR_CODE_RESPONSE]);
            }

            Response::responseRequest(HttpStatus::OK, true, "Estado del elemento actualizado correctamente");
        } catch (Exception $e) {
            Response::responseRequest($e->getCode(), false, $e->getMessage());
        }
    }

    /**
     * Función para cambiar la existencia del elemento.
     * @param array $data - Arreglo asociativo con la información
     * @return void
     */
    public function editarExistencia(array $data = [])
    {
        try {

            if (!is_array($data)) throw new Exception("Tipo de dato recibido no válido.");

            if (empty($data)) throw new Exception("Error al recibir la data");
            $obligatorios = ['co_cantidad', 'tipo_movimiento'];
            $keyMensaje = [
                'co_cantdad' => "Cantidad",
                'tipo_movimiento' => "Tipo movimiento"
            ];

            $resulValidate = $this->dataValidate->validarCampos($data, $obligatorios, $keyMensaje);

            if (!$resulValidate['status']) throw new Exception($resulValidate['message']);

            // Validar si la cantidad solo contiene números.
            if (!$this->regex->validarNumeros($data['co_cantidad'])) throw new Exception("Cantidad digitada no valida");

            $result = $this->modeloElemento->cambiarExistencia($data);
            if (!$result['status']) {
                Response::fail($result['message'], $result);
            }
            Response::success($result['message'], $result);
        } catch (Exception $e) {
            $result = [
                'status' => false,
                'message' => $e->getMessage(),
                'data' => []
            ];

            Response::fail($result['message'], $result);
        }
    }

    /**
     * isSerieAvailable - Función de controlador para capturar la respuesta de validar la disponibilidad de la serie digitada por el usuario, devolver respuesta al usuario, true, significa que existe el elemento en la base de datos, por ende, no debe de registrarse con esa serie, false si es false, no devolver nada.
     * @return void
     */
    public function isSerieAvailable()
    {

        try {
            header(CONTENT_TYPE);
            $data = UtilsFunctions::returnGetDecode();
            $elm_cod = isset($data['elm_cod']) ? (int) $data['elm_cod'] : null;
            if (!$data['isRegistrar'] && is_null($elm_cod)) {
                throw new Exception("codigo y flag incorrectas", HttpStatus::BAD_REQUEST);
            }

            if (empty($data)) throw new Exception("Datos enviados incorrectos", HttpStatus::NOT_FOUND);

            $sqlAvailable = null;
            // usando la flag determinamos si ejecutamos una consulta u otra ya que al registrar el elemento solo requerimos saber la exitencia de la serie serie, al editar tanto la placa como la serie
            if ($data['isRegistrar']) {
                $dataPrepare[CR_DATA] = ['elm_serie' => $data['elm_serie']];
                $sqlAvailable = $this->Elementos->select(['elm_serie'])
                    ->from()
                    ->where(['elm_serie', '=', $data['elm_serie']]);
            } else {
                $dataPrepare[CR_DATA] = ['elm_serie' => $data['elm_serie'], 'elm_cod' => $elm_cod];

                $sqlAvailable = $this->Elementos->select(['elm_serie'])
                    ->from()
                    ->where(['elm_serie', '=', $data['elm_serie']])
                    ->where(['elm_cod', '!=', $elm_cod]);
            }

            $sqlAvailable = $sqlAvailable->prepareSql($dataPrepare)->get();

            if (count($sqlAvailable) > 0) {
                throw new Exception("La serie {$data['elm_serie']} ya esta registrado en la base de datos", HttpStatus::CONFLICT);
            }

            Response::responseRequest(HttpStatus::NO_CONTENT, true, "Serie disponible para registro");
        } catch (Exception $th) {
            $result = [
                'status' => false,
                'message' => $th->getMessage(),
            ];
            Response::responseRequest($th->getCode(), false, "", $result);
        }
    }
}


//     if ($_SERVER['REQUEST_METHOD'] == 'POST') {
//         $input = file_get_contents("php://input");

//         //TODO: validar si data llego bien, en caso de que no, devolver un error 500.
//         $data = json_decode($input, true);

//         $action = $data['action'];
//         unset($data['action']);

//         switch ($action) {

//             case 'registrar':
//                 $elemento = $data;
//                 if (method_exists($elementosController, 'addElement')) {
//                     $elementosController->addElement($elemento);
//                 }
//                 break;

//             default:
//                 break;
//         }
//     }

//     if ($_SERVER['REQUEST_METHOD'] == 'PUT') {
//         $input = file_get_contents("php://input");

//         //TODO: validar si data llego bien, en caso de que no, devolver un error 500.
//         $data = json_decode($input, true);

//         $action = $data['action'];
//         unset($data['action']);


//         switch ($action) {
//             case 'updateElement':
//                 if (method_exists($elementosController, 'editarElemento')) {
//                     $elementosController->editarElemento($data);
//                 }
//                 break;
//
//             case 'ChangeExistencia':
//                 if (method_exists($elementosController, 'editarExistencia')) {
//                     $elementosController->editarExistencia($data);
//                 }
//                 break;
//             default:
//                 # code...
//                 break;
//         }
//     }
//     exit();
// }
