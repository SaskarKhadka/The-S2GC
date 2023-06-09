async function executeFetchCycle() {
  let state = stateDecoder.selectOutput(seqCounter.VALUE());
  while (parseInt(state) < 3) {
    await fetchOps.performOperations(`T${state}`);
    state = stateDecoder.selectOutput(seqCounter.VALUE());
  }
}

async function executeDecodeCycle() {
  let state = stateDecoder.selectOutput(seqCounter.VALUE());

  while (parseInt(state) < 5) {
    await decodeOps.performOperations(`T${state}`);
    state = stateDecoder.selectOutput(seqCounter.VALUE());
  }
}

async function executeEffectiveAddressResolver() {
  let state = stateDecoder.selectOutput(seqCounter.VALUE());
  let i0Val = getValue(i0Id);
  let i1Val = getValue(i1Id);
  let condition = "D31'";
  condition += i1Val == "1" ? "I1" : "I1'";
  condition += i0Val == "1" ? "I0" : "I0'";
  condition += `T${state}`;
  if (parseInt(state) == 5) {
    await resolveEffecAddOps.performOperations(condition);
    state = stateDecoder.selectOutput(seqCounter.VALUE());
  }
}

async function executeRRIOperationCycle() {
  let state = stateDecoder.selectOutput(seqCounter.VALUE());
  let instType = instTypeDecoder.currOutput();
  let i0Val = getValue(i0Id);
  let i1Val = getValue(i1Id);
  let condition = `D${instType}`;
  condition += i1Val == "1" ? "I1" : "I1'";
  condition += i0Val == "1" ? "I0" : "I0'";
  condition += `T${state}`;
  let irValue = Arithmetics.decimalToBinary(getValue(irId)).slice(5);
  let onesPosition = irValue.length - 1 - irValue.indexOf("1");
  condition += `B${onesPosition}`;
  if (parseInt(state) == 5) {
    await rriOps.performOperations(condition);
  }
}

async function executeMRIOperationCycle() {
  let state = stateDecoder.selectOutput(seqCounter.VALUE());
  let instType = instTypeDecoder.currOutput();
  while (parseInt(state) > 5) {
    await mriOps.performOperations(`D${instType}T${state}`);
    if (seqCounter.VALUE() == "0000") break;
    state = stateDecoder.selectOutput(seqCounter.VALUE());
  }
}

function loadInstructionToMemory() {
  const instructions = assembler.getInstructions();
  if (instructions.length > PROGRAM_MEMORY_SIZE) {
    throw new Error(`Program exceeds available instruction memory: ${PROGRAM_MEMORY_SIZE}`);
  }
  let memAddress = PROGRAM_START_ADDRESS;
  for (let instruction of instructions) {
    document.getElementById(memAddress.toString(16).toUpperCase()).innerHTML =
      Arithmetics.binaryToDecimal(instruction);
    memAddress++;
  }
}
// async function simulate() {

// }

async function runInstructions() {
  resetBusArchitecture();
  loadInstructionToMemory();
  captureMemoryBaseline();
  const editedMemValues = document.querySelectorAll(".edited");
  let values = {};
  for (let each of editedMemValues) {
    values[each.id] = each.innerHTML;
  }
  document.getElementById(ssId).innerHTML = "1";
  const MAX_INSTRUCTIONS = 1000;
  let executedInstructions = 0;
  try{
    while (true) {
      if (executedInstructions >= MAX_INSTRUCTIONS) {
        throw new Error("Instruction execution limit exceeded.");
      }
      executedInstructions++;
      await executeFetchCycle();
      await executeDecodeCycle();
      let instType = instTypeDecoder.currOutput();
      if (instType == "31") {
        await executeRRIOperationCycle();
      } else {
        await executeEffectiveAddressResolver();
        await executeMRIOperationCycle();
      }
      if (getValue(ssId) == "0") break;
    }
  } finally {
    resetBusArchitecture();
    resetMemory(values);
  }

  // LDA #-5;asd:INCA;INCB;TESTB #5;JNZ asd;HLT;

  // await simulate();
}

// const button = document.getElementById("run-button");
// button.addEventListener("click", runInstructions);

function resetPlaybackHistory() {
  paused = true;

  playbackSession++;

  myOperations.length = 0;
  myColors.length = 0;
  operationsIndex = -1;

  stack.reset();
}

const button = document.getElementById("run-button");
button.addEventListener("click", async function () {
  resetPlaybackHistory();
  scanner.reset();
  assembler.reset(); 
  const textareaValue = document.getElementById("code-editor").value;
  try {
    scanner.setCode(textareaValue);
    scanner.lexer();
    assembler.setTokens(scanner.tokens());
    assembler.assembleTokens();
    const isHLTFound = assembler.getInstructions().includes(Instructions.rriInstructions.HLT);
    if (!isHLTFound) {
      throw new Error("Program must contain a HLT instruction.");
    }
    removeDisableClassList();
    await runInstructions();
  } catch (ex) {
    createToast("error", ex);
    scanner.reset();
    assembler.reset();
    resetPlaybackHistory();
    resetBusArchitecture();
    addDisableClassList();
  }
});