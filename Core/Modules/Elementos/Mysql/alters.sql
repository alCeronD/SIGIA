-- alters luego de haber entregado el modulo elemento con sus nuevas modificaciones.

ALTER TABLE elementos
ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'fecha de creacion del elemento';

ALTER TABLE elementos
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'fecha de cuando se actualizo el elemento';

-- INDICE A LA TABLA NOMBRE PARA REALIZAR UN FILTRO DE BUSQUEDA

ALTER TABLE `sigia`.`elementos`
ADD INDEX `elm_nombre` (`elm_nombre`);