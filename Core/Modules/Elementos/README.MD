# Plan de factorización del modulo de elementos

## Refactorización y modularización

- Extraer funciones largas o repetitivas a módulos reutilizables.
- Crear un archivo barril (`index.js`) para importar/exportar utilidades desde `utils/`.
- Separar el código en módulos temáticos:
  - `placaHandlers.js` para lógica relacionada con placas
  - `formHandlers.js` para eventos del formulario
  - `selectLoaders.js` para cargar áreas, marcas, etc.
  - `renderElements.js` exclusivamente para renderizar elementos

## 📁 Organización de constantes y selecciones del DOM

- Mover todas las referencias al DOM (como `document.querySelector(...)`) a un archivo `domRefs.js` o `elements.js`.
- Tener un objeto centralizado con los elementos facilita mantenimiento y testing.
- Crear los strings de manera constante, para evitar que sean volatiles.

## 🧼 Limpieza de responsabilidades

- Separar event listeners en otro archivo (`events.js`).
- Mantener la lógica de negocio (render, validaciones, transformaciones) fuera del archivo principal.

## Mejora de UI/UX

- Añadir spinners o loading indicators para procesos async largos.
- Feedback más amigable al usuario cuando hay errores.

## Optimización

- Evitar re-render innecesarios, usar condicionales antes de modificar el DOM.

## 📚 Documentación

- Documentar más funciones con JSDoc como ya empezaste a hacer con `renderElements`.
- Añadir README por módulo si el proyecto crece.

### TODOS

- [X] Implementar relacion entre ca_cod (categorias) con elm_ca_cod (FORANEA DEL CODIGO DE CATEGORIA)
- [X] Implementar vista inicial y re direccionamiento a las vistas iniciales
- [ ] Transformar el archivo elementos.js en controlador para acceder a las diferentes funcionalidades
- [ ] Implementar acceso a las auditorias del modulo
- [ ] Implementar botones de accion
  - [ ] boton editar
  - [ ] boton informacion
  - [ ] boton editar existencia (solo para consumibles)
  - [ ] boton habilitar/inhabilitar
- [ ] Re factorizar todo el controlador y modelo de las transacciones del modulo elementos.
  - [x] Implementar getdata y acceso a la carpeta services de los diferentes modulos como categorias, marcas, departamentos.
  - [x] Renderizar marcas, areas, categorias en los selectores del formulario
  - [x] addicionar funcionalidad store
    - [x] implementar eventos listener dentro del controlador
      - [x] agregado asociar placa o nueva placa en el formulario
      - [x] implementar funcionalidad `isValidate`
      - [x] implementar eventos change para los input
      - [x] implementar validacion de datos de campos obligatorios u opcionales
      - [x] bug: arreglar el bug de duplicado en placas cuando hacemos la opcion de "asociar placa" este nos devuelve doble registro
      - [x] la validacion de los datos se hace con la clase Validator.
      - [x] validacion: validar campos obligatorios esten diligenciados
  - [ ] adicionar funcionalidad save
  - [ ] adicionar funcionalidad changeStatus
    - [x] funcionalidad backend implementa
    - [ ] frontend implementado
  - [ ] adicionar funcionalidad delete
- [x] Ver si podemos acceder a las capas de servicio del modulo areas, categorias, marcas, etc.
- [ ] buscar como evitamos el envio constante de peticiones con el evento onclick
