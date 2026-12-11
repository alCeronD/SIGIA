<!-- Modal cambiar el estado del elemento -->
<div id="modalChangeStatus" class="modal">
  <div id="modalContentElements">
    <div class="modalContentTitleEditar">
      <span id="titleModalEditar">Cambiar el estado del elemento Elemento</span>
      <button type="button" class="closeModalBtn" id="cerrarModalChangeStatus">
        <span class="close-modal">&times;</span>
      </button>
    </div>
    <div class="modalContentForm">
      <form id="changeStatusForm">

        <!-- selectores que se renderizan de manera dinamica -->
        <div class="estados">
        </div>
        <!-- lo usaremos para implementarle el valor al input y enviarlo al backend -->
        <input type="hidden" id="elm_cod" value="" name="elm_cod">

        <div class="modal-footer footerBtn">
          <button type="submit" class="btn waves-effect waves-light left">
            <i class="material-icons">save</i>
          </button>
        </div>
      </form>
    </div>
  </div>
</div>