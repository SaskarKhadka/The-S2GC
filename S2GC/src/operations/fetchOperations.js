class FetchOperations {
  #fetchOperations;

  constructor() {
    this.#fetchOperations = {
      T0: [
        [[this.#pcToBus], [[PCtoBusColors, { needParams: false }, {}]]],
        [[this.#busToAR], [[ARLoadColors, { needParams: false }, {}]]],
        [[this.#incrementSC], [[SCIncrementColors, { needParams: false }, {}]]],
      ],
      T1: [
        [[this.#ramToBus], [[memoryReadColors, { needParams: false }, {}]]],
        [[this.#busToIR], [[IRLoadColors, { needParams: false }, {}]]],
        [[this.#incrementSC], [[SCIncrementColors, { needParams: false }, {}]]],
      ],
      T2: [
        [[this.#incrementPC], [[PCIncrementColors, { needParams: false }, {}]]],
        [[this.#incrementSC], [[SCIncrementColors, { needParams: false }, {}]]],
      ],
    };
  }

  #pcToBus() {
    PCtoBUS();
  }

  #busToAR() {
    loadAR();
  }

  #ramToBus() {
    memoryRead();
  }

  #incrementSC() {
    seqCounter.inrFlag(true);
    seqCounter.increamentValue();
    
    incrementSC();
  }

  #busToIR() {
    loadIR();
  }

  #incrementPC() {
    incrementPC();
  }

  async performOperations(condition) {
    if (this.#fetchOperations[condition] == undefined)
      throw "Invalid decode operation";
    let operations = this.#fetchOperations[condition];
    for (let operation of operations) {
      // myOperations.push([condition, operation]);
      // operation();

      myOperations.push([condition, operation[0][0]]);
      myColors.push(operation[1]);
      operation[0][0]();

      // await new Promise((resolve) =>
      //   setTimeout(() => {
      //     signalOff();
      //     resolve();
      //   }, 50)
      // );
      signalOff();
    }
  }
}
