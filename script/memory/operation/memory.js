function validateMemoryAddress(address) {
  const value = Number(address);

  if (!Number.isInteger(value) || value < MIN_MEMORY_ADDRESS || value > MAX_MEMORY_ADDRESS) {
    throw new Error(`Invalid memory address: ${address}`);
  }

  return value;
}

function memoryWrite() {
  const address = validateMemoryAddress(getValue(arId));
  const memoryCellIdHex = Arithmetics.createStandardSize(
    parseInt(address).toString(16).toUpperCase(),
    4
  );
  let memoryCell = document.getElementById(memoryCellIdHex);
  let busValue = document.getElementById(busId).innerHTML;
  memoryCell.innerHTML = busValue;
  memoryCell.classList.add("edited");
  memoryWriteColors();
}

function memoryRead(toDR = false) {
  const arValue = validateMemoryAddress(document.getElementById(arId).innerHTML);
  let memoryValue = document.getElementById(
    Arithmetics.createStandardSize(
      parseInt(arValue).toString(16).toUpperCase(),
      4
    )
  ).innerHTML;
  if (toDR) {
    const value = Arithmetics.validateSignedRegisterValue(memoryValue);
    const sign = value < 0 ? "1" : "0"
    const magnitude = Math.abs(value);
    const memoryValBin = Arithmetics.decimalToBinary(magnitude);
    const memoryValDec = Arithmetics.binaryToDecimal(Arithmetics.createStandardSize(memoryValBin, 31));
    document.getElementById(busId).innerHTML = sign + memoryValDec;
  } else {
    const value = Number(memoryValue);
    if (!Number.isSafeInteger(value) || value < 0 || value > (2 ** busSize) - 1) {
      throw new Error(`Invalid memory address: ${memoryValue}`);
    }
    let memoryValBin = Arithmetics.decimalToBinary(memoryValue);

    document.getElementById(busId).innerHTML = Arithmetics.binaryToDecimal(
      Arithmetics.createStandardSize(memoryValBin, 32)
    );
  }
  memoryReadColors();
}

// //test
// memoryWrite("1111");
// setTimeout(() => {
//   signalOff();
//   let value = memoryRead();
//   document.getElementById("Bus-content-value").innerHTML = value;
// }, 4000);
