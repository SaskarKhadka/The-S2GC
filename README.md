# S²GC — Basic Computer Emulator

S²GC (Saskar, Saugat, Gaurav, Chandan) is a 32-bit computer along with an emulator consiting of two general purpose registers, a custom instruction set, an assembler, and an interactive microoperation visualizer. Inspired by M. Morris Mano's Basic Computer model in his book <i>Computer System Architecture</i>, this project was developed as our sixth semester Computer Engineering project (COMP 308) at Kathmandu University.

[Live emulator](https://saskarkhadka.com.np/s2gc)

## Features

- 48 assembly instructions and three addressing modes.
- Editable 8K × 32-bit memory and an assembly code editor.
- Visual simulation of register transfers, ALU operations, and processor flags.
- Play, pause, forward and backward microoperation stepping.

## Architecture

| Component | Specification |
| --- | --- |
| Instruction and bus width | 32 bits |
| Memory | 8,192 words (32 KiB) |
| Address width | 13 bits |
| General-purpose registers | AC and B |
| Sequence counter | 4 bits |
| Processor status flags | Carry, Overflow, Sign, Zero |
| Instruction set | 23 memory-reference and 25 register-reference instructions |

Program instructions are loaded starting at decimal address 4096 (hexadecimal `1000`). The data and instruction views provide access to the shared memory.

![Common bus architecture](assets/bus.png)

## Getting started

```bash
git clone https://github.com/SaskarKhadka/The-S2GC.git
cd The-S2GC
python3 -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/).

S²GC uses HTML, CSS, and vanilla JavaScript and can be deployed as a static website. Serve the repository contents, including `README.md`, to make the embedded documentation available.

## Assembly language

| Addressing mode | Example |
| --- | --- |
| Immediate | `LDA #5;` |
| Direct | `LDA @10;` |
| Indirect | `LDA $10;` |

Instructions end with a semicolon. Labels use a colon, and comments begin with `//`.

### Example

```asm
LDA #5;
ADD #3;
STA @10;
HLT;
```

Select **Assemble Code**, then **Play** or **Next** to observe the microoperations. The result, `+8`, is stored in AC and memory address 10 (`000A` in hexadecimal).

The emulator pre-executes the program to record its microoperations, restores the initial processor and memory state, and replays the operations interactively.

## Instruction groups

- **Data transfer:** LDA, LDB, STA, STB, XCHG
- **Arithmetic:** ADD, SUB, INCA, INCB, DECA, DECB
- **Logic:** AND, OR, XOR, NAND, NOR, CMA, CMB
- **Register clearing:** CLA, CLB
- **Shifts:** SHRA, SHLA, SHRB, SHLB
- **Comparison and branching:** TESTA, TESTB, BUN, BSA, JZ, JNZ, JLE, JL, JGE, JG
- **Conditional skipping:** ISZ, SC, SNC, SZ, SNS, SV, SNV, SS, SNE, SLE, SL, SG, SGE
- **Halt:** HLT

## Micro-operations in S²GC

The following register transfer language (RTL) describes the timing states and control conditions of the S²GC computer.

| Component | Specification |
| --- | --- |
| Main memory (RAM) | 8K × 32 bits, 8,192 addressable words |
| Instruction size | 32 bits |
| Operand field | 25 bits (13 bits for an effective memory address) |
| Registers (10) | AR, DR, IR, TR, PC, AC, B, SC, OUTR, INPR |
| Flip-flops (11) | I0, I1, R, IEN, FGI, FGO, SS, C, V, S, Z |

### Operation cycle of S²GC

![Operation cycle of S²GC](assets/execution-flow.png "Operation cycle of S²GC")

Here, `Tn` denotes timing state n, `Dn` denotes decoded opcode n, and `M[AR]` denotes the memory word addressed by AR. A prime (′) denotes logical negation. The sequence counter advances between timing states and clears to zero at the end of an instruction.

### Fetch, decode and effective address

| Cycle | Control condition | Micro-operation |
| --- | --- | --- |
| Fetch | R′T0 | AR ← PC |
| Fetch | R′T1 | IR ← M[AR] |
| Fetch | R′T2 | PC ← PC + 1 |
| Decode | R′T3 | I1 ← IR[31], I0 ← IR[30], D0…D31 ← Decode(IR[29:25]) |
| Decode | R′T4 | If (I1, I0) ≠ (1, 0), AR ← IR[12:0] |
| Direct addressing | D31′ I1′ I0′ T5 | NOP |
| Immediate addressing | D31′ I1 I0′ T5 | DR ← IR[24:0] |
| Indirect addressing | D31′ I1 I0 T5 | AR ← M[AR] |

### Memory-reference instructions (MRI)

For instructions that fetch an operand, **non-immediate** means (I1, I0) ≠ (1, 0). The immediate operand has already been loaded into DR at T5.

`Update PSW`: C ← Cout, V ← Overflow, Z ← NOR(ALU result), S ← ALU result[31].

PSW: Process Status Word

| Instruction | Timing | Micro-operation |
| --- | --- | --- |
| AND | D0T6 | If non-immediate, DR ← M[AR] |
| | D0T7 | AC ← AC ∧ DR, SC ← 0 |
| OR | D1T6 | If non-immediate, DR ← M[AR] |
| | D1T7 | AC ← AC ∨ DR, SC ← 0 |
| XOR | D2T6 | If non-immediate, DR ← M[AR] |
| | D2T7 | AC ← AC ⊕ DR, SC ← 0 |
| NAND | D3T6 | If non-immediate, DR ← M[AR] |
| | D3T7 | AC ← AC ∧ DR |
| | D3T8 | AC ← AC′, SC ← 0 |
| NOR | D4T6 | If non-immediate, DR ← M[AR] |
| | D4T7 | AC ← AC ∨ DR |
| | D4T8 | AC ← AC′, SC ← 0 |
| LDA | D5T6 | If non-immediate, DR ← M[AR] |
| | D5T7 | AC ← DR, SC ← 0 |
| LDB | D6T6 | If non-immediate, DR ← M[AR] |
| | D6T7 | B ← DR, SC ← 0 |
| STA | D7T6 | M[AR] ← AC, SC ← 0 |
| STB | D8T6 | M[AR] ← B, SC ← 0 |
| ISZ | D9T6 | If non-immediate, DR ← M[AR] |
| | D9T7 | DR ← DR + 1 |
| | D9T8 | M[AR] ← DR |
| | D9T9 | If DR = 0, PC ← PC + 1. SC ← 0 |
| BUN | D10T6 | PC ← AR, SC ← 0 |
| BSA | D11T6 | M[AR] ← PC |
| | D11T7 | AR ← AR + 1 |
| | D11T8 | PC ← AR, SC ← 0 |
| XCHG | D12T6 | DR ← M[AR] |
| | D12T7 | M[AR] ← AC |
| | D12T8 | AC ← DR, SC ← 0 |
| ADD | D13T6 | If non-immediate, DR ← M[AR] |
| | D13T7 | AC ← AC + DR, Update PSW, SC ← 0 |
| SUB | D14T6 | If non-immediate, DR ← M[AR] |
| | D14T7 | AC ← AC − DR, Update PSW, SC ← 0 |
| TESTA | D15T6 | If non-immediate, DR ← M[AR] |
| | D15T7 | ALU result ← AC − DR, Update PSW, SC ← 0 |
| TESTB | D16T6 | If non-immediate, DR ← M[AR] |
| | D16T7 | ALU result ← B − DR, Update PSW, SC ← 0 |
| JZ | D17T6 | If Z = 1, PC ← AR. SC ← 0 |
| JNZ | D18T6 | If Z = 0, PC ← AR. SC ← 0 |
| JLE | D19T6 | If (S ⊕ V) = 1 or Z = 1, PC ← AR. SC ← 0 |
| JL | D20T6 | If (S ⊕ V) = 1, PC ← AR. SC ← 0 |
| JGE | D21T6 | If (S ⊕ V) = 0, PC ← AR. SC ← 0 |
| JG | D22T6 | If (S ⊕ V) = 0 and Z = 0, PC ← AR. SC ← 0 |

### Register-reference instructions (RRI)

r = D31 I1′ I0′ T5
Bi = IR[i], i = 0...24. 
r: SC ← 0

| Instruction | Control condition | Micro-operation |
| --- | --- | --- |
| DECA | rB24 | AC ← AC − 1 |
| DECB | rB23 | B ← B − 1 |
| CLA | rB22 | AC ← 0 |
| CLB | rB21 | B ← 0 |
| CMA | rB20 | AC ← AC′ |
| CMB | rB19 | B ← B′ |
| SHRA | rB18 | AC ← shr AC, C ← old AC[0] |
| SHLA | rB17 | AC ← shl AC, C ← old AC[31], V ← Overflow |
| SHRB | rB16 | B ← shr B, C ← old B[0] |
| SHLB | rB15 | B ← shl B, C ← old B[31], V ← Overflow |
| INCA | rB14 | AC ← AC + 1 |
| INCB | rB13 | B ← B + 1 |
| SC | rB12 | If C = 1, PC ← PC + 1 |
| SNC | rB11 | If C = 0, PC ← PC + 1 |
| SZ | rB10 | If Z = 1, PC ← PC + 1 |
| SNS | rB9 | If S = 0, PC ← PC + 1 |
| SV | rB8 | If V = 1, PC ← PC + 1 |
| SNV | rB7 | If V = 0, PC ← PC + 1 |
| SS | rB6 | If S = 1, PC ← PC + 1 |
| SNE | rB5 | If Z = 0, PC ← PC + 1 |
| SLE | rB4 | If (S ⊕ V) = 1 or Z = 1, PC ← PC + 1 |
| SL | rB3 | If (S ⊕ V) = 1, PC ← PC + 1 |
| SG | rB2 | If (S ⊕ V) = 0 and Z = 0, PC ← PC + 1 |
| SGE | rB1 | If (S ⊕ V) = 0, PC ← PC + 1 |
| HLT | rB0 | SS ← 0 |

### Interrupt cycle (original design)

Interrupt execution is part of the original design specififcation but is not implemented in this emulator.

| Control condition | Micro-operation |
| --- | --- |
| T0′ T1′ T2′ T3′ · IEN · (FGI ∨ FGO) | R ← 1 |
| RT0 | AR ← 0, TR ← PC |
| RT1 | M[AR] ← TR, PC ← 0 |
| RT2 | PC ← PC + 1, IEN ← 0 |
| RT3 | R ← 0, SC ← 0 |

### Input/output instructions (original design)

p = D31 I1 I0 T5
Bi = IR[i], i = 0..3
p: SC ← 0 

These instructions are part of the original design specification but are not implemented in this emulator.

| Instruction | Control condition | Micro-operation |
| --- | --- | --- |
| OUT | pB3 | OUTR ← AC[7:0], FGO ← 0 |
| INP | pB2 | AC[7:0] ← INPR, FGI ← 0 |
| IOF | pB1 | IEN ← 0 |
| ION | pB0 | IEN ← 1 |


## Contributors

- [Gaurav Khadka](https://github.com/purplequi)
- [Saskar Khadka](https://github.com/SaskarKhadka)
- [Chandan Mahato](https://github.com/chandankmahato)
- [Saugat Poudel](https://github.com/saugat078)

Project supervisor: Mr. Dhiraj Shrestha. 
Project coordinator: Dr. Rajani Chulyadyo.
