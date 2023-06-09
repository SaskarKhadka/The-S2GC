let ARContentID = document.getElementById("AR-content-value");
function loadAR() {
  let busValue = document.getElementById("bus-content-value").innerHTML;
  const busValueBin = Arithmetics.createStandardSize(
    Arithmetics.decimalToBinary(parseInt(busValue)),
    32
  );
  ARContentID.innerHTML = Arithmetics.binaryToDecimal(
    busValueBin.slice(busSize - arSize)
  );
  ARLoadColors();
}

function incrementAR() {
  ARContentID.innerHTML = (Number(ARContentID.innerHTML) + 1) % (2 ** arSize);
  ARIncrementColors();
}

function clearAR() {
  ARContentID.innerHTML = "0000";
  ARClearColors();
}

function ARtoBUS() {
  document.getElementById("bus-content-value").innerHTML =
    ARContentID.innerHTML;
  ARtoBusColors();
}

// //test
// loadAR("1111");
// signalOff();
// incrementAR();
// signalOff();
// clearAR();
// signalOff();
// ARtoBUS();
