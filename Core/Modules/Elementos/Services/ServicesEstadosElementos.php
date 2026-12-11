<?php

class ServicesEstadosElementos
{
  protected EstadosElementosModel $EstadosElementos;
  public function __construct()
  {
    $this->EstadosElementos = new EstadosElementosModel();
  }
  public function getData()
  {
    // si es una peticion desde el lado del cliente
    if (UtilsFunctions::ajaxGeneral()) {
      header(CONTENT_TYPE);
      $dataResponse = $this->EstadosElementos->select()->from()->prepareSql()->get();

      Response::responseRequest(HttpStatus::OK, TRUE, "Estados de los elementos", $dataResponse);
    }
    // si es una peticion interna desde otro controlador
  }
}
