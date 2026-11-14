<?php
require_once __DIR__ . '/../Helpers/Autoload.php';
require_once realpath(BASE_PATH . '/../Config/Conn.php');


/**
 * crear toda la estructura general de consultas, extiende de los modelos creados
 */
abstract class Crud
{
  protected $countLastMethod = 0;
  protected $lastMethod = "";
  protected PDO $conn; # En donde se guarda la conexion
  protected  $sql; # String que crea la consulta sql
  protected  $table; # Nombre de la tabla, hereda su valor desde el modelo
  protected  $campos; # Arreglo que contiene campos de la tabla, hereda su valor desde el modelo
  protected  $id; # primary key de la tabla, hereda su valor desde el modelo
  protected $stmt; # en donde se guarda el mysqliprepared

  public function __construct()
  {
    $this->conn = (new Conn)->getConnect();
  }

  # Función para transformar el arreglo de campos en cadenas de string
  public function organizarCampos(array $datos = ["*"])
  {
    $cadena = "";
    foreach ($datos as $dta) {
      if ($dta === 'created_at' || $dta === 'updated_at') continue;
      // echo $datos;
      $cadena .= $dta . ", ";
    }

    return trim($cadena, ", ");
  }

  # Funcion para organizar los campos de los datos de la tabla en caso de que los vamos a realizar proceso transaccional como insert o update.
  public function organizarDatos($datos)
  {
    $string = "";

    foreach ($datos as $key => $camp) {
      // valido que las keys esten en el modelo de las tablas;
      if (in_array($key, $this->campos)) {

        // validamos que una de las claves sea key
        if (array_key_exists('__index', $datos)) {
          $indexKey = $datos['__index'];
          $string .= ":{$key}{$indexKey}" . ", ";
        } else {
          $string .= ":$key" . ", ";
        }
      }
    }
    return trim($string, ", ");
  }

  /**
   * Function para crear los campos a actualizar junto a la cantidad de parametros, es una function auxiliar.
   *
   * @param array $datos - arreglo clave valor con el name del input que viene desde el formulario y el value debe ser el valor a actualizar.
   * @return string
   */
  public function organizarDatosUpdate(array $datos = [])
  {
    $sql = "";
    foreach ($datos as $key => $value) {

      if (in_array($key, $this->campos)) {
        $sql .= "$key = :{$key} ,";
      }
    }
    return trim($sql, ", ");
  }

  /**
   * function para crear sentencia select
   *
   * @param boolean $campos - flag para determinar si hacemos un select con * o en su defecto con los campos de la tabla sin su id.
   * @return $this
   */
  public function select(array $sql = [], bool $campos = false)
  {

    $campos = ($campos) ? $this->campos : ["*"];
    if (empty($sql)) {
      $this->sql .= "SELECT " . $this->organizarCampos($campos);
    } else {

      $this->sql .= "SELECT {$this->organizarCampos($sql)}";
    }
    return $this;
  }
  public function from(string $table = '')
  {
    // validamos si esta vacio el parametro, para o aplicar un select basico con la tabla o un select con la tabla y su respectivo alias.
    $this->sql .= empty($table) ? " FROM {$this->table}" : " FROM {$table}";
    return $this;
  }
  public function insert(array $insertValue)
  {
    $resultValidate = $this->validateArrays($insertValue);

    $orderArray = $this->ordenarArreglo($insertValue);
    // validamos si es un arreglo con arreglos internos.
    if ($resultValidate) {

      $this->sql = "INSERT INTO " . $this->table . " (" . $this->organizarCampos($this->campos) . ") ";
      $newRow = [];
      foreach ($insertValue as $key => $value) {
        $newRow[] = "(" . $this->organizarDatos($value) . ")";
      }

      $this->sql .= "VALUES ";

      $this->sql .= implode(", ", $newRow);

      return $this;
    }

    // opction por defecto
    $this->sql = "INSERT INTO " . $this->table . " (" . $this->organizarCampos($this->campos) . ") VALUES (" . $this->organizarDatos($orderArray) . ")";

    return $this;
  }
  public function delete()
  {
    $this->sql = "DELETE FROM " . $this->table;
    return $this;
  }

  /**
   * function Crear estructura UPDATE para la actualizacion de datos
   *
   * @param array $datos - arreglo clave valor en donde la clave debe ser igual al valor asignado en name del input de los formularios, y value su valor a actualizar.
   * @return $this
   */
  public function update(array $datos = [])
  {
    $valuesUpdate = $this->organizarDatosUpdate($datos);
    $this->sql .= "UPDATE $this->table SET $valuesUpdate";
    return $this;
  }

  /**
   * Function para retornar la cadena where del mysql
   * @param mixed $datos - ['columna', 'operador', 'valor'] - con esta estructura se define el where especifico.
   * @param mixed $datos - [] arreglo vacio concatena con el primary key
   * @return $this
   */
  public function where(mixed $datos = [])
  {
    // si enviamos un arreglo, creamos toda la estructura con normalidad, sino, un closure
    $this->lastMethod = __FUNCTION__;
    $function = "WHERE";
    if ($this->lastMethod === "where") {
      $this->countLastMethod++;
      if ($this->countLastMethod > 1) {
        $function = "AND";
      }
    }

    if (is_array($datos)) {
      if (!empty($datos)) {
        $columna = $datos[0];
        $operador = $datos[1];
        $valor = $datos[2];
        $columnaReference = null;

        $hasPoint = str_contains($columna, '.');
        if ($hasPoint) {
          $columnaReference = str_replace('.', '_', $columna);
        } else {
          $columnaReference = $columna;
        }
        $this->sql .= " $function $columna $operador :$columnaReference";
      } else {

        // necesito los datos, para validar que existen y asi validarlos, los operadores de comparacion
        $this->sql .= " $function $this->id = :{$this->id}";
      }
    }

    if (is_callable($datos)) {
      // instanciamos la misma clase porque en este caso es estatica.
      $subQuery = new static();
      $subQuery->sql = ""; //Limpio la sql

      // pasamos por parametro la nueva instancia estatica para asi ejecutar los procesos de la clase crud
      $datos($subQuery);
      $innerSql = trim($subQuery->sql);


      $innerSql = preg_replace('/^(WHERE|AND|OR)\s+/i', '', $innerSql);

      if (!empty($innerSql)) {
        // Adjuntamos el bloque agrupado por paréntesis a la consulta principal
        $this->sql .= " $function ($innerSql)";
      }


      return $this;
    }

    return $this;
  }
  public function groupBy() {}

  /**
   * Function para definir el orden del campo, como parámetro se recomienda enviar el index de la tabla, por defecto, asigna el id.
   * @param string|null $campo - String o null para definir el index de la tabla, si no se envia nada, se determina que es el id de la tabla, en caso contrario, se valida la información enviada
   * @param boolean $ASC - flag para determinar si es ascendente o descendente dependiendo del booleano recibido
   * @return $this;
   */
  public function orderBy(string $campo = "", bool $ASC = true)
  {
    $campoValido = "";
    if (empty($campo)) {
      $campoValido = $this->id;
    } else {
      $campoValido = $campo;
    }

    // Function para definir el orden del campo, como parámetro se recomienda enviar el index de la tabla, por defecto, asigna el id.

    if (in_array($campo, $this->campos)) {
      $campoValido = $campo;
    }
    $ASC = ($ASC) ? 'ASC' : 'DESC';
    $this->sql .= " ORDER BY {$campoValido} $ASC";
    return $this;
  }
  public function limit()
  {
    $this->sql .= " LIMIT :limit";
    return $this;
  }

  public function offset()
  {
    $this->sql .= " OFFSET :offset";

    return $this;
  }

  /**
   * Metodo para armar una consulta between entre un rango especifico.
   *
   * @param string $campo - nombre del campo de la tabla
   * @param array $valores - arreglo que contiene los valores a implementar
   * @return $this;
   */
  public function whereBetween(string $campo, array $valores = [])
  {
    if (str_contains($this->sql, "WHERE")) {
      $this->sql .= " AND {$campo} BETWEEN {$valores[0]} {$this->and()} {$valores[1]}";
    } else {
      $this->sql .= " WHERE {$campo} BETWEEN {$valores[0]} {$this->and()} {$valores[1]}";
    }

    return $this;
  }

  public function orWhere($valores = [])
  {
    $string = "";

    $campo = $valores[0];
    $operador = $valores[1];
    $valor = $valores[2];

    $string = " {$campo} {$operador} :{$campo},";
    $string = trim($string, ", ");
    // $string = "(" . $string . ")";

    $this->sql .= " OR {$string}";

    // var_dump($string);
    // $this->sql .= "{$columna} IN $string";
    return $this;
  }

  /**
   * Function para crear estructura string con la condicional In seguido de los valores requeridos.
   *
   * @param array $valores - [] listado de valores clave valor
   * @return $this;
   */
  public function whereIn(array $valores = [], string $columna = "",)
  {
    $funcion = "";
    if ($this->lastMethod === 'where') {
      $funcion = "AND";
    } else {
      $funcion = "WHERE";
    }

    $this->sql .= " $funcion ";
    $string = "";
    foreach ($valores as $key => $value) {
      $string .= ":{$key},";
    }
    // eliminamos la coma del final
    $string = trim($string, ", ");
    $string = "(" . $string . ")";
    $this->sql .= "{$columna} IN $string";
    return $this;
  }

  public function and()
  {
    return "AND";
  }


  /**
   * Function left join
   * @param string $tabla -
   * @param string $column1 -
   * @param string $operador
   * @param string $column2
   * @return $this;
   */
  public function leftJoin(string $tabla = '', string $column1 = '', string $operador = '', string $column2 = '')
  {
    $this->sql .= " LEFT JOIN $tabla ON $column1 $operador $column2";
    return $this;
  }

  /**
   * Inner join sql
   *
   * @param string $tabla - nombre de la tabla a relacionar
   * @param string $column1 - llave primaria de la $tabla
   * @param string $operador - operador comparativo
   * @param string $column2 - relacion foranea de la tabla asociada
   * @return $this
   */
  public function innerJoin(string $tabla = '', string $column1 = '', string $operador = '', string $column2 = '')
  {
    $this->sql .= " INNER JOIN $tabla ON $column1 $operador $column2";
    return $this;
  }

  public function rightJoin(string $tabla = '', string $column1 = '', string $operador = '', string $column2 = '')
  {
    $this->sql .= " RIGHT JOIN $tabla ON $column1 $operador $column2";
    return $this;
  }

  /**
   * Funcion para escribir fragmentos de consulta SQL DIRECTAMENTE, se recomienda usar solamente para codigo SQL NATIVO.
   *
   * @param string $sql
   * @return $this;
   */
  public function raw(String $sql = "")
  {
    $this->sql .= ", {$sql}";
    return $this;
  }

  public function find(mixed $parameter)
  {
    if (is_int($parameter)) {
      $dataPrepare[CR_DATA] = [
        "limit" => 1,
        "{$this->getKeyName()}" => $parameter
      ];
      //consulta basica usando el parametero int con el id
      $sql = $this->select()
        ->from()
        ->where(["{$this->getKeyName()}", "=", "{$parameter}"])
        ->limit()->prepareSql($dataPrepare)
        ->get()[0];


      return $sql;
    }
    // var_dump(is_array($parameter));

    // var_dump(is_int($parameter));
  }

  // TODO: Implementarlo en un futuro cuando mejore la implementacion del PREPARESQL
  // public function first()
  // {
  //   $this->sql .= "{$this->limit()}";
  //   return $this;
  // }

  # Function para preparar la consulta y pasar los valores por referencia
  public function prepareSql(array $datos = [])
  {
    try {

      $select = explode(' ', $this->sql);


      $this->stmt = $this->conn->prepare($this->sql);

      #Extraigo la informacion
      $data = isset($datos['data']) ? ($datos['data']) : [];
      // Si es un select, solamente preparamos la consulta y retornamos su resultado
      if ((strpos($this->sql, 'SELECT') === 0) && ($select[0] === "SELECT")) {

        if (str_contains($this->sql, "COUNT")) {
          if (!empty($data)) {
            foreach ($data as $key => $value) {
              $this->stmt->bindValue(":{$key}", $value);
            }

            return $this;
          } else {
            return $this;
          }
        }

        // validar si el string contiene o WHERE u OFFSET O LIMIT
        $hasOffset = str_contains($this->sql, "OFFSET");
        $hasLimit = str_contains($this->sql, "LIMIT");

        # Validar si requiere paginación
        if ($hasOffset && $hasLimit) {
          foreach ($data as $key => $value) {
            $this->stmt->bindValue(":{$key}", $value);
          }
        }
        foreach ($data as $key => $value) {
          $marcador = ":" . $key;
          // valido si el marcador enviado existe en los datos que enviamos, si existe, este lo agrega en su valor.
          if (str_contains($this->sql, $marcador)) {
            $this->stmt->bindValue(":{$key}", $value);
          }
        }

        return $this;
      } else {
        if (empty($datos)) throw new PDOException('Faltan datos de ejecuccion');

        // en un contexto en donde no tengo el arreglo ordenado
        foreach ($data as $key => $value) {
          $marcador = ":" . $key;
          if (str_contains($this->sql, $marcador)) {
            $this->stmt->bindValue($marcador, $value);
          }
        }
        return $this;
      }
    } catch (\PDOException $th) {
      var_dump($th);
      return [
        'status' => false,
        'sqlState' => $th->errorInfo[0], //Codigo generico de error
        'codeError' => $th->errorInfo[1]  //Codigo especifico del error
      ];
    }
  }

  # Obtener el resultado sql y devolverlo
  public function get(): array
  {
    try {
      # Variable para verificar si es un select
      $checkSelect = explode(' ', $this->sql);

      if (!$this->stmt->execute()) throw new PDOException($this->conn->errorInfo()[0], $this->conn->errorCode());

      $lastId = str_contains(strtoupper($this->sql), 'INSERT') ? $this->conn->lastInsertId() : '';

      # Verificamos si es un select para solamente devolver un arreglo asociativo
      if ((strpos($this->sql, 'SELECT') === 0) && ($checkSelect[0] === "SELECT")) {
        if (str_contains(strtoupper($this->sql), "COUNT")) {
          $rowCounts = (int) $this->stmt->fetchColumn();
          $this->cleanQuery();
          return [
            'rowCounts' => $rowCounts
          ];
        }

        $result = $this->stmt->fetchAll(PDO::FETCH_ASSOC);
        $this->cleanQuery();
        return $result;
      }

      if (str_contains(strtoupper($this->sql), "UPDATE")) {
        $rowCounts = $this->stmt->rowCount();
        $this->cleanQuery();
        return [
          'status' => true,
          'rowCounts' => $rowCounts
        ];
      }
      // VALIDAMOS SI EXISTE UNA TRANSACCION, EN CASO DE SER ASI, SIMPLEMENTE RETORNAMOS EL ESTATUS Y EN EL CONTROLADOR APLICAMOS EL COMMIT Y EL CLEAN QUERY.
      if ($this->conn->inTransaction()) {
        return [
          'lastId' => $lastId,
          'status' => true,
          'message' => $this->conn->inTransaction()
        ];
      }

      $this->cleanQuery();
      return [
        'status' => true,
        'lastId' => $lastId
      ];
    } catch (\PDOException $e) {
      if ($this->conn->inTransaction()) {
        $this->conn->rollBack();
      }
      return [
        'status' => false,
        'sqlState' => $e->errorInfo[0] ?? null, //Codigo generico de error
        'codeError' => $e->errorInfo[1] ?? null,  //Codigo especifico del error
        'messageError' => $e->getMessage()
      ];
    }
  }

  /**
   * Function para devolver la cantidad de registros de una tabla
   *
   * @return $this
   */
  public function getCount()
  {
    $this->sql = "SELECT COUNT(*) FROM $this->table";

    return $this;
  }

  public function count(String $column = "", String $alias = "")
  {
    if (empty($column)) $column = "*";
    if (empty($alias)) $alias = "totalRegistros";
    $this->sql .= "SELECT COUNT($column) AS $alias";
    return $this;
  }

  /**
   * function para limpiar la consulta luego de ejecutar todo el proceso.
   *
   * @return void
   */
  public function cleanQuery()
  {
    $this->sql = "";
    $this->stmt = null;
    $this->countLastMethod = 0;
  }

  /**
   * Function para validar si los arreglos son multiples. o uno plano
   *
   * @return bool
   */
  public function validateArrays(array $datos = []): bool
  {
    $primerElemento = reset($datos);

    return is_array($primerElemento);
  }

  public function getKeyName()
  {
    return $this->id;
  }

  /**
   * Function que devuelve consulta en forma de string
   *
   * @return string
   */
  public function showSql(): string
  {
    return $this->sql;
  }

  /**
   * Function para retornar el nombre de la tabla del modelo.
   *
   * @return string
   */
  public function getTable(): string
  {
    return $this->table;
  }

  public function beginTransaction()
  {
    if ($this->conn && !$this->conn->inTransaction()) {
      $this->conn->beginTransaction();
    }
  }

  /**
   * Esta funcionalidad se usa para ordenar el arreglo de los datos basado en el orden de los campos del modelo a usar.
   *
   * @return array
   */
  public function ordenarArreglo(array $datos = []): array
  {
    $newOrder = [];

    foreach ($this->campos as $value) {
      if (array_key_exists($value, $datos)) {
        $newOrder[] = [
          $value => $datos[$value]
        ];
      }
    }
    $finalOrder = [];
    $finalOrder = array_merge(...$newOrder);
    return $finalOrder;
  }

  public function commit()
  {
    $result = false;
    if ($this->conn && $this->conn->inTransaction()) {
      $result = $this->conn->commit();
    }
    $this->cleanQuery();
    return $result;
  }

  public function rollback()
  {
    if ($this->conn->inTransaction()) {
      $this->conn->rollBack();
    }
  }
}
