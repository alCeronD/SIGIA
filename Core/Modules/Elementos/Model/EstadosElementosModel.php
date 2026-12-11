<?php

// tabla estados_elementos
class EstadosElementosModel extends Crud
{
  protected $id = "est_el_cod";
  protected $table = "estados_elementos";
  protected $campos = [
    'est_nombre', //placa identificadora del elemento (llave foranea)
    'est_descripcion', //serial interno identificador
    'created_at', // fecha de creacion del elemento
    'updated_at' // fecha de cuando se actualizo el elemento
  ];
}
