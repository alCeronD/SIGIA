<!-- Modal Registrar Elemento -->
<div id="addElementModal" class="modal">
    <div id="modalContentElements">
        <div class="modalContentTitle">
            <span class="" id="titleModal">Nuevo Elemento</span>
            <button type="button" class="closeModalBtn" id="cerrarModalRegistrar">
                <span class="close-modal">&times;</span>
            </button>
        </div>
        <div class="modalContentForm">
            <form id="addElementForm">
                <div class="placa">
                    <!-- Inputs radio de la placa, dependiendo de la placa, me debe de mostrar uno u otro. -->
                    <div class="radioPlaca">
                        <label for="">¿Desea asociar el elemento nuevo a una placa o registrar una placa nueva? *</label>
                        <div class="newPlaca">
                            <p>
                                <label>
                                    <input class="with-gap" name="placaRadio" type="radio" id="nuevaPlaca" />
                                    <span>Nueva placa</span>
                                </label>
                            </p>
                        </div>
                        <div class="selectedPlaca">
                            <p>
                                <label>
                                    <input class="with-gap" name="placaRadio" type="radio" id="selectPlaca" />
                                    <span>Asociar placa</span>
                                </label>
                            </p>
                        </div>
                    </div>
                    <div class="placaInputs">
                        <!-- INPUTS DE PLACAS QUE SELECCIONE EL INPUT RADIO NUEVA PLACA -->
                        <div class="contentPlaca">
                            <div class="inputPlaca input-field">
                                <input id="elm_placa" name="elm_placa" type="text">
                                <label for="elm_placa">Número de placa *</label>
                            </div>
                            <div class="inputSerie input-field">
                                <!-- Validar: no permitir caracteres @ ni # -->
                                <input id="elm_serie" name="elm_serie" type="text">
                                <label for="elm_serie">Serie * : Ejemplo = 922919587-1</label>
                            </div>
                        </div>
                        <!-- INPUTS DE LAS PLACAS ASOCIADAS. -->
                        <div class="placaAssocContent">
                            <div class="selectPlaca">
                                <label for="elm_placa">Digite el número de placa</label>
                                <span id="respuestaPlaca" style="display: none;"></span>
                                <input type="text" name="elm_placa" id="searchPlaca">
                            </div>
                            <div class="contentPlacaAssoc">
                                <label for="serialPlaca">Serial asociado</label>
                                <input type="text" name="elm_serie" id="serialPlacaAssoc">
                            </div>
                            <div class="tableResult">
                                <table class="striped responsive-table" id="tablePlaca">
                                    <thead id="tHeaderPlacaResult">
                                        <tr>
                                            <th id="elm_placa">Codigo</th>
                                            <th>Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tbodyPlacaResult"></tbody>
                                    <tfoot id="tFooterPlacaResult"></tfoot>
                                </table>
                            </div>
                        </div>

                    </div>
                </div>
                <div class="nombre">
                    <label for="elm_nombre">Nombre elemento: *</label>
                    <input id="elm_nombre" name="elm_nombre" type="text" placeholder="">
                </div>
                <div class="areas">
                    <!-- se renderiza por javascript usando la funcionalidad RenderSelect de la clase RENDER. -->
                    <!-- <input type="hidden" name="" id="selectAreaHidden">
                    <label for="elm_area_cod">Departamento * </label>
                    <select id="selectAreas" class="select_area" name="elm_area_cod">
                    </select> -->
                </div>

                <!-- Los elementos select disabled No capturan la data en el evento submit, se creo el evento hidden para pasar el valor del hidden al select, así validar que el usuario haya seleccionado o no la categoria. -->
                <div class="categorias">
                    <!-- <input type="hidden" name="" id="selectCategoriasHidden" value="">
                    <label for="categoriaSelect">Categoria:</label>
                    <select name="elm_categoria" id="selectCategorias" class=""></select> -->
                </div>

                <div class="marcas">
                    <!-- <input type="hidden" name="" id="selectMarcaHidden" value="">
                    <label for="elm_ma_cod">Marca:</label>
                    <select class="" name="elm_ma_cod" id="selectMarca"></select> -->
                </div>

                <div class="tipoElemento">
                    <div class="radioTpElemento">
                        <label for="selectTpElemento">Tipo Elemento: *</label>
                        <div class="checkboxDevolutivo">
                            <p>
                                <label>
                                    <input class="with-gap" name="elm_cod_tp_elemento" type="radio" id="devolutivoCheckbox" value="1" />
                                    <span>Devolutivo</span>
                                </label>
                            </p>
                        </div>
                        <div class="checkboxConsumible">
                            <p>
                                <label>
                                    <input class="with-gap" name="elm_cod_tp_elemento" type="radio" id="consumibleCheckbox" value="2" />
                                    <span>Consumible</span>
                                </label>
                            </p>
                        </div>
                    </div>
                    <div class="checkboxTpElemento">
                        <div class="unidadMedida">
                            <select class="" name="elm_uni_medida" id="undMedida">
                                <option value="" selected="selected" disabled="disabled">Seleccione una opción</option>
                                <option value="1">Unitario</option>
                                <option value="2">Caja</option>
                                <option value="3">Galon</option>
                            </select>
                            <label for="elm_uni_medida">Unidad Medida:</label>
                        </div>
                        <div class="cantidadElemento">
                            <input type="text" name="elm_existencia" id="inputCantidad">
                            <label for="elm_existencia">Cantidad:</label>
                        </div>
                    </div>
                </div>

                <div class="apuntes">
                    <!-- Observacion -->
                    <div class="input-field observacion">
                        <textarea id="observacionInput" class="materialize-textarea" name="elm_observacion" data-length="120"></textarea>
                        <label for="observacionInput">Observación</label>
                    </div>
                    <div class="input-field sugerencia">
                        <textarea id="sugerenciaInput" class="materialize-textarea" name="elm_sugerencia" data-length="120"></textarea>
                        <label for="sugerenciaInput">Sugerencia</label>
                    </div>
                </div>

                <div class="modal-footer footerBtn">
                    <button type="submit" class="btn waves-effect waves-light left"><i class="material-icons">save</i></button>
                </div>
            </form>
        </div>
    </div>
</div>