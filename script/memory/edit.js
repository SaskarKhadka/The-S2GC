//enabling to edit table
for (let cell of document.querySelectorAll(".cellData")) {
  cell.ondblclick = () => editable.edit(cell);
}

var editable = {
  selected: null,
  value: "",
  wasEdited: false,

  edit: (cell) => {
    if (!paused && myOperations.length > 0) {
      pauseSimulation();
    }
    cell.ondblclick = "";

    cell.contentEditable = true;
    cell.focus();

    cell.classList.add("edit");
    editable.selected = cell;
    editable.value = cell.innerHTML;
    editable.wasEdited = cell.classList.contains("edited");
    window.addEventListener("click", editable.close);
    cell.oninput = () => {
      cell.classList.add("edited");
      if (myOperations.length > 0) {
        resetPlaybackHistory();
        addDisableClassList();
        signalOff();
        createToast(
          "info",
          "Memory changed. Assemble the program again."
        );
  }
    };
    cell.onkeydown = (evt) => {
      if (evt.key == "Enter" || evt.key == "Escape") {
        evt.preventDefault();
        editable.close(evt.key == "Enter" ? true : false);
      }
    };
  },

  close: (evt) => {
    if (!editable.selected) return;
    if (evt.target != editable.selected) {
      if (evt === false) {
        editable.selected.innerHTML = editable.value;
        if (editable.wasEdited) {
          editable.selected.classList.add("edited");
        } else {
          editable.selected.classList.remove("edited");
        }
      }
      window.getSelection().removeAllRanges();
      editable.selected.contentEditable = false;

      window.removeEventListener("click", editable.close);
      let cell = editable.selected;
      cell.oninput = null;
      cell.onkeydown = null;
      cell.ondblclick = () => editable.edit(cell);

      cell.classList.remove("edit");
      editable.selected = null;
      editable.value = "";
      editable.wasEdited = false;
    }
  },
};
