import { debounce } from '../../../../public/assets/js/utils/cases.js';
import { ElementosViewController } from './ElementosView/ControllerElementosView.js';
import {
  estadoFiltros,
  filtroTipo,
  inputBusqueda,
  setEstadoFiltro,
  typeElements,
} from './ElementosView/SelectorsElementosView.js';
document.addEventListener('DOMContentLoaded', () => {
  let Elm = new ElementosViewController();

  // Elm.init();
  // PROCESO DE BUSQUEDA DE UN ELEMENTO
  inputBusqueda.addEventListener(
    'input',
    debounce((f) => {
      f.preventDefault();
      let valueInput = f.target.value.trim();
      setEstadoFiltro('busqueda', valueInput);
      Elm.render(estadoFiltros);
    }, 500)
  );

  // PROCESO DE FILTRO DE UN ELEMENTO
  filtroTipo.addEventListener('change', (e) => {
    e.stopPropagation();
    e.preventDefault();

    // const selectedOption = e.target.options[e.target.selectedIndex].value.toLowerCase();
    const selectedOption = e.target.options[e.target.selectedIndex].label.toLowerCase();
    // console.log(e.target.options[e.target.selectedIndex].label);
    if ([typeElements.dev, typeElements.consu].includes(selectedOption)) {
      setEstadoFiltro('tipo', selectedOption);
    } else {
      setEstadoFiltro('tipo', typeElements.all);
    }

    Elm.render(estadoFiltros);
  });

  Elm.paginate();
});
