---
title: "Beyond the GPU: Rethinking the Personal AI Computer"
description: "Exploring modular AI computers, discrete accelerators, and diverse computing architectures for local AI."
date: 2026-11-29
author: Cenz Wong
tags: [AI, Local AI, Hardware, Computing Architecture]
slug: beyond-the-gpu
---

# Beyond the GPU: Rethinking the Personal AI Computer

*From Modular NPUs to Physics-Diverse Computing*

29 November 2026

## Introduction

For decades, the personal computer has followed a familiar pattern: a general-purpose processor, system memory, storage, and optional expansion cards. Graphics processing introduced another class of programmable processor, and the GPU eventually became a central component of modern AI infrastructure.

But AI workloads are changing what we expect a computer to do. A personal AI system may need to run a language model continuously, transcribe meetings, index thousands of photographs, generate embeddings, answer questions about local documents, and coordinate multiple agents. These tasks have different requirements for memory capacity, bandwidth, latency and energy consumption. They do not necessarily belong on the same processor.

The GPU remains an exceptionally capable platform for AI, particularly because of its mature programming ecosystem. The question is not whether we should abandon it. Rather, **what if the next personal AI computer were designed around multiple, independently expandable computing resources instead of a single dominant accelerator?**

Recent hardware provides an opportunity to explore that question: compact AI appliances such as Tiiny AI Pocket Lab, ARM motherboards such as Radxa Orion, discrete neural processing units (dNPUs), and new chips that perform computations inside memory or even in the optical domain.

```mermaid
flowchart TD
    A[CPU-centric computing<br/>General-purpose execution] --> B[GPU-accelerated computing<br/>Massively parallel operations]
    B --> C[Heterogeneous computing<br/>CPU + GPU + NPU]
    C --> D[Modular AI computing<br/>Replaceable accelerators and memory]
    D --> E[Physics-diverse computing<br/>Digital, analog and optical execution]
```

This is a conceptual progression, not a prediction that one generation will replace another. The interesting possibility is that all these architectures can coexist.

## 1. The rise of the personal AI computer

Cloud AI offers access to powerful models without requiring users to manage hardware. Local AI offers a complementary set of advantages: data locality, offline operation, greater control over model deployment, and the possibility of running long-lived workloads without paying for every inference request. Those advantages come with a cost: users must provide their own compute, memory, electricity and maintenance.

Tiiny AI Pocket Lab illustrates a different approach to that trade-off. Its advertised architecture combines an Arm-based system-on-chip, a 30 TOPS integrated NPU, a 160 INT8 TOPS discrete NPU, and 80 GB of memory. Crucially, the memory is divided into two pools: 32 GB on the host SoC and 48 GB on the accelerator. Tiiny also promotes PowerInfer as a key part of its local inference solution [1].

```mermaid
flowchart LR
    subgraph H[Host SoC]
        CPU[ARM CPU]
        INPU[Integrated NPU]
        HRAM[(32 GB system memory)]
        CPU --- HRAM
        INPU --- HRAM
    end
    subgraph D[Discrete accelerator]
        NPU[160 INT8 TOPS dNPU]
        DRAM[(48 GB device memory)]
        NPU --- DRAM
    end
    H <-->|Interconnect| D
    R[Heterogeneous inference runtime] --> CPU
    R --> NPU
```

The interesting part is not the aggregate TOPS figure. It is the combination of a general-purpose host, specialised compute and a substantial amount of device-local memory, coordinated by software.

PowerInfer research offers a useful precedent: its original paper investigates exploiting activation locality to distribute LLM computation between a CPU and a consumer GPU [2]. That does not establish that the public implementation can reproduce every feature of Tiiny's commercial device, but it illustrates why intelligent scheduling matters as much as hardware selection.

Tiiny is a useful case study because it treats local intelligence as a dedicated computing capability rather than a feature that must be squeezed into a conventional desktop. The next question is whether a similar system can be assembled using independently available components.

## 2. Can we build our own AI computer?

The Radxa Orion O6 and O6N are interesting starting points. Both use the CIX P1, a 12-core Arm processor with an integrated GPU and approximately 30 TOPS of NPU acceleration. They offer configurations with up to 64 GB of system memory [3].

The larger O6 uses a Mini-ITX form factor and exposes a full-size PCIe slot. The O6N uses a smaller Nano-ITX layout. Radxa advertises support for external M.2 AI accelerator modules with up to 48 GB of memory and 160 INT8 TOPS on the O6N V1.20 revision [4].

The Orion O6 has also received Arm SystemReady SR certification; its certification documentation identifies SBSA Level 6 [5]. Standardised firmware and system interfaces can reduce reliance on board-specific operating-system images, although they do not guarantee that every GPU, NPU or external accelerator driver will work.

This makes Orion an interesting host platform for a local AI system. It can begin life as a general-purpose ARM Linux computer, and accelerators can be added when a suitable workload or software ecosystem justifies the investment.

One possible design pairs the O6N with the HOUMO LQ50f, an accelerator whose published specifications include 48 GB of LPDDR5/LPDDR5X, up to 153.6 GB/s memory bandwidth and 160 TOPS of vendor-defined elastic compute [6]. The resulting design would have 112 GB of aggregate physical memory, divided into 64 GB of host RAM and 48 GB of device RAM.

```mermaid
flowchart LR
    A[Local applications] --> H[Orion O6N<br/>Linux ARM64]
    subgraph Host[Host compute]
        H --> C[CPU / GPU / integrated NPU]
        C --- M[(64 GB system RAM)]
    end
    H --> S[(NVMe SSD)]
    H <-->|PCIe| N[HOUMO LQ50f]
    N --- D[(48 GB device RAM)]
```

| Design | Host memory | Discrete accelerator memory | Aggregate memory |
|---|---:|---:|---:|
| Tiiny AI Pocket Lab | 32 GB | 48 GB | 80 GB |
| Orion alone | 64 GB | — | 64 GB |
| Orion + AX-M1 | 64 GB | 8 GB | 72 GB |
| Orion + LQ50f | 64 GB | 48 GB | 112 GB |

The final row is a proposed configuration, not a validated build. Connector dimensions, power delivery, cooling, firmware, ARM64 drivers and the inference runtime must all be checked. In particular, an accelerator with similar specifications to Tiiny's dNPU does not automatically reproduce its performance or commercial software integration.

That distinction is essential. An appliance sells an integrated experience; a motherboard sells a platform on which to build one. A DIY platform may provide more flexibility, but it is not necessarily cheaper once accelerator pricing, integration effort and supporting components are included.

### Memory is becoming a first-class resource

For local AI, the question is increasingly not just how fast a processor can calculate, but where model weights reside and how quickly they can reach the compute engine.

At four bits per parameter, the ideal raw weight storage for a 32-billion-parameter model is 16 GB. A 70-billion-parameter model requires 35 GB before quantisation metadata, runtime buffers, activations and the key-value (KV) cache are considered. Context length, batch size and model architecture can materially change the actual requirement.

A large pool of host memory can support more models through CPU inference. Dedicated accelerator memory can keep data close to a specialised processor. Unified memory can reduce transfers between supported engines, while physically separate pools require explicit coordination.

```mermaid
flowchart TB
    subgraph U[Shared memory architecture]
        U1[CPU] --- UM[(System memory)]
        U2[GPU] --- UM
        U3[NPU] --- UM
    end
    subgraph P[Discrete accelerator architecture]
        P1[Host CPU] --- PM[(System memory)]
        P2[Accelerator] --- DM[(Device memory)]
        P1 <-->|PCIe| P2
    end
```

Memory capacity and bandwidth must be considered together. LLM generation at small batch sizes is often sensitive to the cost of reading weights and KV-cache data; prompt processing tends to expose more parallel arithmetic. A high TOPS figure is therefore not sufficient evidence of high token generation speed.

**Aggregate memory is not unified memory.** Adding physical memory to a computer only increases the maximum usable model size when the software can place and access that memory effectively.

## 3. The emerging discrete NPU ecosystem

NPUs have become familiar through AI PCs and mobile SoCs. Intel AI Boost, Qualcomm Hexagon, AMD XDNA and the CIX integrated NPU are examples of accelerators incorporated into a larger processor platform. But a second ecosystem is emerging: independently attached AI modules with their own compute engines and, in some cases, their own DRAM.

This is a meaningful architectural distinction. A discrete NPU can potentially be added, removed or upgraded without replacing the host computer.

| Accelerator | Dedicated DRAM | Advertised compute | Design emphasis |
|---|---:|---|---|
| Google Coral Edge TPU | No general-purpose external DRAM pool | 4 TOPS | Small quantised edge models |
| Hailo-10H | Up to 8 GB in documented products | 40 INT4 / 20 INT8 TOPS | Vision and compact GenAI |
| Radxa AICore AX-M1 | 4 or 8 GB | 24 INT8 TOPS | Vision, audio, small LLMs |
| NXP Ara240 | 16 GB module option | 40 eTOPS | Embedded generative AI |
| HOUMO LQ50f | Up to 48 GB | 160 elastic TOPS | Memory-intensive inference |
| Axelera Europa Edge 232p | 32 or 64 GB | 629 peak INT8 TOPS | Vision and generative AI |

Sources: manufacturer product documentation [6–12]. These are not interchangeable benchmark results: precision, sparsity, operation counting and supported models differ. Availability and retail pricing also vary.

The AX-M1 is particularly interesting as an inexpensive entry point into this architecture. Its AXERA AX8850 integrates CPU cores, a 24 TOPS NPU, dedicated memory and multimedia processing hardware. Radxa lists Orion among its validated host platforms [7].

Rather than using the AX-M1 to accelerate every operation of a large LLM, I would initially treat it as a dedicated inference worker. It could handle image recognition, speech transcription, visual descriptions or a small language model while the host runs a larger reasoning model and a vector database. Each task would need a compatible model and runtime.

The host and accelerator would be working on different parts of the overall application, rather than attempting to share every layer of the same neural network.

## 4. What if AI compute were as expandable as storage?

A NAS provides an appealing analogy. Instead of replacing the entire system whenever more storage is required, users add drives or replace existing ones. Could a personal AI computer adopt a similar expansion model?

Imagine an Orion O6 with eight 8 GB AX-M1 modules attached through an appropriate PCIe switch. The theoretical system inventory would be:

| Resource | Proposed configuration |
|---|---:|
| Host memory | 64 GB |
| Accelerator memory | 8 × 8 GB = 64 GB |
| Aggregate physical memory | 128 GB |
| External NPU peak arithmetic | 8 × 24 = 192 INT8 TOPS |
| Module power budget | Up to 64 W at 8 W per module, before the host and switch |

Radxa's example AXCL-SMI output reports 7,040 MiB of accelerator-addressable CMM memory on an 8 GB device [13]. Eight identical allocations would amount to 55 GiB before model-specific allocations. Neither the 128 GB physical total nor the 192 TOPS arithmetic sum represents the capacity or speed available to a single model.

```mermaid
flowchart TD
    H[Orion O6<br/>64 GB host memory] --> SW[Active PCIe switch]
    SW --> N1[AX-M1 1<br/>8 GB]
    SW --> N2[AX-M1 2<br/>8 GB]
    SW --> N3[AX-M1 3<br/>8 GB]
    SW --> N4[AX-M1 4<br/>8 GB]
    SW --> N5[AX-M1 5<br/>8 GB]
    SW --> N6[AX-M1 6<br/>8 GB]
    SW --> N7[AX-M1 7<br/>8 GB]
    SW --> N8[AX-M1 8<br/>8 GB]
```

*Conceptual topology only. The Orion does not natively provide eight accelerator slots.*

There are two very different ways to exploit the modules.

### Model parallelism

A single model could be partitioned across multiple accelerators, using layer or tensor parallelism. This would potentially increase the available memory for one inference workload. AXERA's runtime exposes a multi-device configuration, and its model compilation tooling includes tensor-parallel options [14]. However, these capabilities are not evidence that arbitrary 70B models or eight-card deployments work today.

### Independent inference

A separate model or replica could run on each accelerator. This may be considerably easier to deploy, and potentially more useful for concurrent agents, vision pipelines, speech processing and document indexing. Independent requests minimise communication between devices and allow specialised workers to remain resident in memory.

```mermaid
flowchart TB
    subgraph A[Model parallelism]
        L[One large model] --> A1[Partition 1]
        L --> A2[Partition 2]
        L --> A3[Partition 3]
        A1 <--> A2
        A2 <--> A3
    end
    subgraph B[Independent inference]
        Q[Workload scheduler] --> B1[Vision worker]
        Q --> B2[Speech worker]
        Q --> B3[Language worker]
    end
```

The NAS analogy is useful, but it has limits. Storage devices can expose a common block interface; accelerators expose different instruction sets, graph compilers, memory management semantics and supported operations. Compute capacity is not as interchangeable as storage capacity.

There are also physical constraints. The documented O6 full-size PCIe slot carries Gen4 x8 signals and does not support bifurcation [15]. Multiple endpoints would therefore require a compatible active switch or a different host topology. Its uplink bandwidth would be shared, and the enclosure would need adequate power and cooling. A storage-oriented M.2 expansion card should not be assumed to support arbitrary accelerator endpoints.

The practical experiment is to begin with one card, then two, then four. Validate device enumeration, model compilation, independent throughput, distributed model execution and communication overhead before attempting eight. Measure wall power, latency, cost and failures, not just aggregate TOPS.

The long-term idea is a **modular AI server**: a computer whose inference capabilities can evolve independently of its host processor.

## 5. Beyond conventional digital computing

The modular accelerator ecosystem becomes even more interesting when we consider that an NPU does not have to use the same physical mechanism as a conventional digital processor.

Most modern computers use digital logic to perform arithmetic. Even specialised digital accelerators must spend energy moving weights and activations between different levels of memory. Inference provides an opportunity to reorganise this relationship, especially because many neural-network operations are matrix multiplications.

### Digital compute-in-memory

Digital compute-in-memory (CIM) performs certain computations within or very close to memory arrays. It aims to reduce data movement while maintaining digital arithmetic. Axelera's architecture is one example; HOUMO also develops SRAM-based compute-in-memory technology. Their products still have external DRAM and data paths: CIM does not eliminate all memory traffic.

### Analog compute-in-memory

Analog approaches exploit physical electrical properties to calculate weighted sums. In a simplified resistive crossbar, input voltages interact with conductances representing weights. The output current is proportional to a weighted sum. Capacitor-based designs can instead use stored charge and charge redistribution.

```mermaid
flowchart LR
    subgraph D[Conventional digital computation]
        W[(Weight memory)] <-->|Repeated transfers| C[Digital arithmetic]
    end
    subgraph A[Analog compute-in-memory]
        I[Input encoding] --> X[Memory array<br/>Physical weighted sums]
        X --> O[Output sensing and digitisation]
        O --> P[Digital processing]
    end
```

EnCharge AI uses charge-domain computation with metal capacitors [16]. Published reporting describes its EN100 configurations with 32 GB of memory in an M.2 format and 128 GB across four chips in a PCIe card, with reported power envelopes of 8.25 W and 40 W respectively [17]. These are announced configurations, not independently verified retail products or LLM benchmarks.

Mythic takes another approach, storing model weights in flash memory and using analog computation at the point of storage [18]. Such designs highlight the possibility of reducing the energy spent transporting weights rather than simply increasing arithmetic throughput.

Analog computation is not free of challenges. Noise, precision, device variation, calibration and conversion between digital and analog signals all affect end-to-end performance. Digital processing is still necessary for many operations, including control flow and memory management.

### Photonic computing

Photonic processors use optical signals to perform selected mathematical operations. Q.ANT, for example, develops integrated photonic processors based on lithium niobate and has reported demonstrations of AI workloads [19].

Optical parallelism can be attractive for certain mathematical kernels, but data encoding, conversion, memory and unsupported operations remain part of the system. Demonstrating a photonic kernel is not the same as demonstrating a competitive general-purpose LLM server.

### Neuromorphic computing

Neuromorphic processors adopt principles inspired by neural systems, such as event-driven computation. BrainChip's Akida is an example of a fully digital neuromorphic implementation [20]. Rather than treating every input identically, event-driven systems can focus computation on relevant changes, making them interesting for sensing and always-on workloads.

| Architecture | Physical or computational approach | Potential strengths |
|---|---|---|
| Conventional digital | Binary logic | Generality and mature toolchains |
| Digital CIM | Digital arithmetic near or within memory | Reduced weight movement |
| Analog CIM | Electrical charge or conductance | Energy-efficient matrix operations |
| Photonic | Optical signals | Specialised parallel mathematical operations |
| Neuromorphic | Event-driven computation | Low-power sensing and sparse workloads |

These categories can overlap. Neuromorphic describes a computational approach, not necessarily a different physical medium; photonic and analog systems may also contain substantial digital logic.

I use **physics-diverse computing** here as a descriptive term for a system that can exploit different physical mechanisms of computation alongside conventional digital processors. The idea is not that analog or optical processors will replace digital computers. It is that specialised hardware may coexist within the same system or computing fabric.

## 6. The real bottleneck is software

All this hardware exposes a fundamental problem: physical connectivity does not guarantee software interoperability.

A PCIe card can be enumerated successfully while remaining unusable for a particular model. AXERA uses AXCL and AX-LLM; Hailo uses HailoRT; Intel NPU inference is supported through OpenVINO; Qualcomm provides its own runtime and model deployment tools. Other accelerators have their own compilers, quantisation formats and graph constraints.

This fragmentation affects model portability, developer experience and the long-term usefulness of a device. An OpenAI-compatible API can make inference services easier to consume, but it cannot make incompatible compiled models interchangeable. A scheduler can choose an appropriate runtime, but it cannot invent support for an unsupported operator.

A useful abstraction must therefore operate at several levels:

| Layer | Responsibility |
|---|---|
| Application API | Chat, embeddings, vision, speech and other semantic capabilities |
| Capability registry | Discover devices, supported models, memory, precision and availability |
| Scheduler | Choose execution targets based on constraints and measured performance |
| Runtime adapters | Translate requests into supported backend-specific operations |
| Model lifecycle | Manage compatible artifacts, compilation, placement and loading |
| Hardware and telemetry | Drivers, device utilisation, power, temperature and failures |

```mermaid
flowchart TD
    A[Applications and AI agents] --> API[Capability-oriented API]
    API --> S[Hardware-aware scheduler]
    R[Capability registry<br/>Models, memory, performance] <--> S
    S --> CPU[llama.cpp adapter]
    S --> AX[AXCL / AX-LLM adapter]
    S --> HM[HOUMO runtime adapter]
    S --> F[Future accelerator adapter]
    CPU --> D1[CPU / GPU]
    AX --> D2[AX-M1 modules]
    HM --> D3[Discrete LLM NPU]
    F --> D4[Analog / photonic device]
    D1 -. Telemetry .-> R
    D2 -. Telemetry .-> R
    D3 -. Telemetry .-> R
    D4 -. Telemetry .-> R
```

A sensible first step is model-level or request-level routing. Send the complete workload to a backend that already supports it. Only investigate layer-level or operator-level partitioning once the necessary runtime interfaces, data formats and transfer costs are understood.

Google's newer Coral NPU initiative, which proposes an open architecture and developer ecosystem for edge inference, is a relevant example of work towards reducing fragmentation [21]. It is distinct from the original Coral Edge TPU product line. Whether common architectures or higher-level APIs ultimately dominate remains an open question.

For a project such as Software Fabric, the implication is that a generic execution layer should remain separate from model-specific acceleration. SSH can launch a workload on another host; a local inference adapter can select an accelerator within that host. The transport does not need to understand matrix arithmetic, and the application does not need to know which PCIe device is executing the model.

That separation is what makes the architecture extensible. It also keeps the initial implementation achievable without writing a universal compiler.

## 7. A vision for the next personal computer

Imagine a local AI system built from a general-purpose Linux host, storage, a large-memory inference accelerator, a multimedia inference module and a future low-power analog processor. Instead of installing one giant model to handle every task, it could maintain several specialised models and use the most appropriate engine for each request.

```mermaid
flowchart TD
    A[Personal AI applications<br/>Agents, RAG, search, automation] --> G[Unified capability gateway]
    G --> F[Compute fabric<br/>Discovery, routing, observability]
    F --> H[Host CPU / GPU<br/>General-purpose tasks]
    F --> L[Large-memory NPU<br/>Language and reasoning]
    F --> M[Multimedia NPU<br/>Vision and audio]
    F --> E[Analog or photonic accelerator<br/>Supported inference kernels]
    H --> S[(Local data and model storage)]
    L -. Results .-> G
    M -. Results .-> G
    E -. Results .-> G
```

*Proposed reference architecture, not a claim of existing cross-vendor runtime integration.*

The system should be hardware-agnostic at the application boundary, runtime-aware at the scheduling layer, modular where practical, local-first without excluding cloud execution, and transparent about the cost and limitations of every device.

A credible prototype would start with an Orion and a single AX-M1. It would expose a common inference endpoint, record model compatibility and benchmark representative workloads. A second module would test independent execution and supported multi-device configurations. Larger cards and alternative computing architectures could be evaluated later using the same capability contracts.

Success should be judged by useful work rather than impressive specification sheets: maximum validated model size, time to first token, sustained generation speed, concurrent throughput, end-to-end energy consumption, software portability and total cost. These metrics would show whether modularity delivers practical value.

A future personal AI computer need not be a miniature replica of a datacentre GPU server. It could be a collection of specialised processors and memory resources, assembled around the needs of its owner and orchestrated through software.

## Conclusion

The rise of local AI is creating an opportunity to reconsider the personal computer. Devices such as Tiiny show the appeal of purpose-built AI appliances. Platforms such as Orion suggest a more open route to assembling heterogeneous systems, while discrete accelerators provide new opportunities to expand compute and memory. Analog, in-memory, photonic and neuromorphic technologies widen the set of possible execution mechanisms.

The challenge is to connect those capabilities without mistaking physical expansion for software scalability. Memory must be accessible, runtimes must support the models, and the economics must make sense. The designs explored here are hypotheses that deserve measurement, not guarantees of performance.

The GPU is likely to remain central to many AI workloads. But the most interesting personal AI computers may be those that do not require one processor to do everything.

**What NAS did for personal storage, modular AI computing could potentially do for personal intelligence infrastructure.**

The next abstraction may not be a faster processor. It may be a computing system that allows applications to express what they need, while the underlying fabric determines how — and where — that computation should happen.

---

## References

Specifications and development status reviewed on 29 November 2026. Manufacturer claims are distinguished from proposed designs and independently validated results; no physical prototype or comparative benchmark was performed for this article.

1. [Tiiny AI — Pocket Lab specifications](https://www.tiiny.ai/pages/tiiny-pocket)
2. [Song et al. — PowerInfer: Fast Large Language Model Serving with a Consumer-grade GPU, SOSP 2024](https://doi.org/10.1145/3694715.3695964)
3. [Radxa — Orion O6](https://docs.radxa.com/en/orion/o6) and [Orion O6N documentation](https://docs.radxa.com/en/orion/o6n)
4. [Radxa — Orion O6N product specifications and board revisions](https://radxa.com/products/orion/o6n/)
5. [Radxa — Arm SystemReady SR certification and supporting documentation](https://dl.radxa.com/orion/o6/images/bios/SystemReady/latest/)
6. [HOUMO — LQ50f eM.2 product introduction](https://developer.houmoai.com/hmdoc/v3/m50/hardware-manuals/latest/product-manuals/lm5010-m.2/LQ50f_eM.2_product_introduction/intro/index.html) and [M50 announcement](https://www.houmo.cn/1/35/NewsDetails.html)
7. [Radxa — AICore AX-M1 documentation](https://docs.radxa.com/en/aicore/ax-m1) and [validated host platforms](https://docs.radxa.com/en/aicore/ax-m1/getting-started)
8. [Google — Coral Edge TPU technology](https://www.coral.withgoogle.com/technology)
9. [Hailo — Accelerator product portfolio](https://hailo.ai/products/) and [Raspberry Pi — AI HAT+ 2](https://www.raspberrypi.com/products/ai-hat-plus-2/)
10. [NXP — Ara240 Discrete NPU](https://www.nxp.com/products/ARA240) and [16 GB module](https://www.nxp.com/design/design-center/development-boards-and-designs/ARA2-M2-16G-GT)
11. [Axelera AI — Edge 232p accelerator](https://store.axelera.ai/products/axelera-edge-232p)
12. [Microchip — Hailo-10H M.2 module](https://www.microchip.com/en-us/product/hailo-10h-m2)
13. [Radxa — AXCL-SMI tool and example memory allocation](https://docs.radxa.com/en/aicore/ax-m1/axcl-smi)
14. [AXERA — AX-LLM runtime configuration](https://github.com/AXERA-TECH/ax-llm/blob/axllm/docs/configuration.md) and [model compilation documentation](https://github.com/AXERA-TECH/pulsar2-docs/blob/main/source/appendix/build_llm.md)
15. [Radxa — Orion O6 user manual](https://dl.radxa.com/orion/o6/docs/rad-doc-0123_radxa_orion_o6_user_manual__version_0.8_g148a184.pdf)
16. [EnCharge AI — Charge-domain computing technology](https://www.enchargeai.com/technology)
17. [EE Times — EnCharge Picks the PC for Its First Analog AI Chip](https://www.eetimes.com/encharge-picks-the-pc-for-its-first-analog-ai-chip/)
18. [Mythic — Analog processing architecture](https://www.mythic.ai/)
19. [Q.ANT — Photonic computing](https://qant.com/photonic-computing/) and [Generative AI demonstrations](https://qant.com/press-releases/q-ant-runs-generative-ai-on-photonic-hardware/)
20. [BrainChip — Akida neuromorphic processor](https://www.brainchipinc.com/ip/)
21. [Google Developers — Coral NPU open architecture](https://developers.google.com/coral/guides/intro-coralNPU)
