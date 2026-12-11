<div class="container">
    <div class="contentElements">
        <div class="headerContent">
            <!-- Título -->
            <?php include_once BASE_PATH . '/../../public/partials/breadCrumbs.php'; ?>
            <div class="titleRolesRunciones menuTitle">
                <span id="textTitleAreas" class="textTitleSpan">Gestión de elementos del sistema</span>
                <!-- agregar elemento nuevo -->
                <button type="button" class="waves-effect waves-light btn" id="btnAddElement">+</button>
                <a href="<?php echo Router::createRoute(CR_DASHBOARD, CR_DASHBOARD, CR_DASHBOARD_LOWER_CASE, false, CR_DASHBOARD_LOWER_CASE); ?>"
                    class="close-btn"
                    title="Volver al dashboard">&times;</a>
            </div>
            <!-- Filtro + boton de busqueda -->
            <div class="filtroHeaderElement">
                <div class="input-field">
                    <select id="" class="filtroTipo">
                        <option value="" disabled selected>Tipo elemento</option>
                        <option value="1">Todos</option>
                        <option value="2">Devolutivo</option>
                        <option value="3">Consumible</option>
                    </select>
                    <label>Seleccione el tipo de elemento</label>
                </div>
                <div class="buscarHeaderElement input-field col s3">
                    <i class="material-icons  prefix">search</i>
                    <input type="text" id="inputBusqueda" class="validate">
                    <label for="inputBusqueda">Nombre del elemento, placa o serie</label>
                    <!-- <input id="inputBusqueda" type="text" placeholder="Buscar elementos"> -->
                </div>
            </div>

        </div>
        <div class="contentTableElements">
            <table class="table table-striped table-bordered table-responsive-fixed text-center align-middle" id="tableElements">
                <thead class="table-light" id="theaderElements">
                    <tr>
                        <th id="placa">Placa</th>
                        <th id="nombreElemento">Nombre</th>
                        <th id="cantidad">Existencia</th>
                        <th id="nombreUnidad">Unidad de Medida</th>
                        <th id="tipoElemento">Tipo de Elemento</th>
                        <th id="estadoElemento">Estado</th>
                        <th id="nombreArea">Área</th>
                        <th id="actionButtons">Acciones</th>
                    </tr>
                </thead>
                <tbody id="tbodyElements">
                </tbody>
                <tfoot id="tfootElements"></tfoot>
            </table>
        </div>
        <div class="footerElements">
            <!-- <div class="notes">
                <span id="totalPages"></span>
            </div>
            <div class="pages">
                <button type="button" class="waves-effect btn" id="previewElements">
                    <i class="material-icons">chevron_left</i>
                </button>
                <button type="button" class="waves-effect btn" id="nextElements">
                    <i class="material-icons">chevron_right</i>
                </button>
            </div> -->
        </div>
    </div>
</div>

<?php
require_once 'modalRegistrarElementos.php';
require_once 'modalChangeStatus.php';
// require_once 'modalEditarElemento.php';
// require_once 'modalVerMas.php';
// require_once 'modalAddExistencia.php';
?>