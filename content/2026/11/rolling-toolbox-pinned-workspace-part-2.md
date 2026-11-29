---
series:
  name: "Beyond Python"
  order: 6
title: "Rolling Toolbox, Pinned Workspace — Part 2: Beyond Language Dependencies"
description: "Extending a native-first development environment with Pixi, multi-language toolchains, progressive isolation and declarative environment management."
date: "2026-11-29"
tags: "Development Environment, Mise, Pixi, Podman, Polyglot, DDA, AI Agents"
slug: "rolling-toolbox-pinned-workspace-part-2"
author: "Cenz Wong"
---

# Rolling Toolbox, Pinned Workspace — Part 2: Beyond Language Dependencies

*Extending native-first development across programming languages, native dependencies, reproducible environments and portable execution.*

In my previous article, [Rolling Toolbox, Pinned Workspace](https://cenz.hashnode.dev/rolling-toolbox-pinned-workspace), I explored a development environment built around Homebrew, Mise, uv, pnpm and Podman.

The central idea was simple:

> Native configurations are the contract. Mise is the convenience layer.

I wanted an all-in-one management experience, not an all-in-one package manager.

The original architecture focused primarily on Python and JavaScript. It separated the global development toolbox from individual project dependencies, allowing personal tools to evolve without accidentally changing existing projects.

However, as I started exploring native computing, additional programming languages and different hardware platforms, I encountered several unanswered questions.

- How should I manage compilers, assemblers and native libraries?
- Can system-level dependencies have their own virtual environments?
- How can the same philosophy extend to Rust, Go, Java, C++ and other programming languages?
- When should I use a package manager, a container or a virtual machine?
- How can development environments become portable across different machines?
- How can humans, AI agents and CI pipelines operate against the same development contract?

These questions led me to extend the original architecture with [Pixi](https://pixi.sh/), a native and cross-language environment manager, and to reconsider how the different layers of a development environment should cooperate.

The result is a broader philosophy that I call **Declarative Development Architecture (DDA)**.

It is not a new software product, package manager or industry standard. It is a proposed architecture for composing existing development tools around clear ownership, reproducible environments and predictable execution.

## 1. Beyond Python and JavaScript

The original architecture is not inherently specific to Python or JavaScript.

Mise can manage a wide range of programming language runtimes, toolchains and standalone executables. However, selecting a language runtime is different from managing its application dependencies.

Each programming ecosystem already has its own conventions for dependency resolution, compilation, testing and distribution.

Rather than replacing these conventions, I want to preserve them.

| Ecosystem | Toolchain management | Dependency / build management | Native configuration |
|---|---|---|---|
| Python | Mise | uv | `pyproject.toml`, `uv.lock` |
| JavaScript / TypeScript | Mise | pnpm | `package.json`, `pnpm-lock.yaml` |
| Rust | Mise / rustup | Cargo | `Cargo.toml`, `Cargo.lock` |
| Go | Mise | Go Modules | `go.mod`, `go.sum` |
| Java / Kotlin | Mise | Gradle / Maven | `build.gradle.kts`, `pom.xml` |
| Ruby | Mise | Bundler | `Gemfile`, `Gemfile.lock` |
| PHP | Mise | Composer | `composer.json`, `composer.lock` |
| C# / .NET | Mise | .NET CLI / NuGet | `global.json`, `.csproj` |
| Swift | Xcode / Swift toolchain | Swift Package Manager | `Package.swift`, `Package.resolved` |
| Elixir | Mise | Mix | `mix.exs`, `mix.lock` |
| C / C++ | Mise / Pixi | CMake / Conan / Make | `CMakeLists.txt`, `conanfile.py` |
| Assembly | Mise / Pixi | NASM / Binutils / Make | `pixi.toml`, `Makefile` |
| Scientific computing | Mise / Pixi | Pixi | `pixi.toml`, `pixi.lock` |
| WebAssembly | Mise / Native SDK | Cargo / pnpm / Emscripten | Ecosystem-specific |
| Container workloads | Host container runtime | Podman | `Containerfile`, `compose.yaml` |

The exact installation mechanism depends on the operating system, architecture and toolchain requirements.

The architecture does not require every language to be managed identically.

```mermaid
flowchart TD
    D["Developer / AI Agent / CI"]
    M["Mise<br/>Optional Control Plane"]

    D --> M

    M --> PY["Python"]
    M --> JS["JavaScript"]
    M --> RS["Rust"]
    M --> GO["Go"]
    M --> JV["Java"]
    M --> NT["Native Computing"]

    PY --> UV["uv"]
    JS --> PN["pnpm"]
    RS --> CA["Cargo"]
    GO --> GM["Go Modules"]
    JV --> GR["Gradle / Maven"]
    NT --> PX["Pixi / CMake / Make"]

    UV --> W["Pinned Workspace"]
    PN --> W
    CA --> W
    GM --> W
    GR --> W
    PX --> W

    D -. Native tools remain accessible .-> W

    classDef control fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef native fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef workspace fill:#dcfce7,stroke:#16a34a,color:#14532d

    class M control
    class UV,PN,CA,GM,GR,PX native
    class W workspace
```

Mise provides a consistent management experience across ecosystems without requiring them to abandon their native tools.

**Standardisation does not require homogenisation.**

## 2. Extending the Rolling Toolbox

My global Mise configuration can now accommodate additional languages and package managers.

```toml
# ~/.config/mise/config.toml

[tools]
python = "latest"
uv = "latest"

node = "lts"
pnpm = "latest"

rust = "stable"
go = "latest"
ruby = "latest"

pixi = "latest"

[settings]
minimum_release_age = "24h"

idiomatic_version_file_enable_tools = [
    "python",
    "node",
    "pnpm",
    "rust",
    "go",
    "ruby",
    "java",
    "dotnet"
]

python.uv_venv_auto = "source"
```

This is an illustrative toolbox inventory, not a requirement to install every language.

I install tools according to my needs.

```bash
mise use -g pixi@latest
mise use -g rust@stable
mise use -g go@latest
```

The global toolbox remains rolling and can be updated deliberately:

```bash
mise upgrade --global --dry-run
mise upgrade --global
```

Individual projects, however, should continue using native version declarations wherever practical.

| Ecosystem | Version declaration |
|---|---|
| Python | `.python-version` |
| Node.js | `.node-version` |
| pnpm | `packageManager` in `package.json` |
| Rust | `rust-toolchain.toml` |
| Go | `go.mod`, `.go-version` where appropriate |
| Ruby | `.ruby-version` |
| Java | `.java-version`, `.sdkmanrc` |
| .NET | `global.json` |

Not every version declaration is an exact runtime pin. Some express minimum requirements or compatibility ranges. Exact development versions should be recorded separately where necessary.

For example, a Rust project can preserve its native toolchain configuration:

```toml
# rust-toolchain.toml

[toolchain]
channel = "1.85.0"
components = ["rustfmt", "clippy"]
```

The version is illustrative; actual projects should select a reviewed, supported release.

The developer can then use ordinary Rust commands:

```bash
cargo build --locked
cargo test --locked
cargo fmt --check
```

A developer using rustup instead of Mise should still be able to work on the same repository.

This preserves the removal test introduced in Part 1:

> If Mise disappears from the repository, the project should remain usable through its native development tools.

## 3. The Missing Layer: Native Dependencies

Language-specific package managers solve only part of the development environment problem.

Recently, I repurposed my 2015 MacBook Pro as an Ubuntu Server for lightweight computing experiments.

One project I wanted to explore was [llm.asm](https://github.com/alesha-pro/llm.asm), an LLM inference engine written in x86-64 Assembly.

A conventional approach to preparing the build environment would involve installing dependencies through APT:

```bash
sudo apt update
sudo apt install -y nasm binutils make git
```

There is nothing inherently wrong with this approach.

However, it introduces project-specific build dependencies into the host operating system.

Consider what happens after dozens of different experiments.

```mermaid
flowchart TD
    A["Assembly Experiment"] --> H
    B["Computer Vision Project"] --> H
    C["Audio Processing Project"] --> H
    D["Machine Learning Project"] --> H

    H["Host Package Manager"]

    H --> N["NASM / Binutils"]
    H --> F["FFmpeg"]
    H --> O["OpenCV"]
    H --> G["Compilers / Shared Libraries"]

    N --> S["Shared Host Environment"]
    F --> S
    O --> S
    G --> S

    S --> R["Configuration Drift"]
    S --> V["Potential Version Conflicts"]
    S --> U["Unclear Dependency Ownership"]

    classDef host fill:#fef3c7,stroke:#d97706,color:#78350f
    class H,S,R,V,U host
```

The host gradually accumulates packages that belong to individual projects.

Over time, it becomes increasingly difficult to determine which dependencies are still required, which versions were originally used and which packages can safely be removed.

Python developers already have a solution to a similar problem: virtual environments.

JavaScript developers have project-local dependency graphs.

This raises an interesting question:

**If Python dependencies can have their own virtual environment, why shouldn't native software dependencies have one too?**

## 4. Introducing Pixi: A Virtual Environment Beyond Python

Pixi is a cross-platform package and environment manager built around the Conda ecosystem, with support for PyPI dependencies.

Unlike a language-specific package manager, Pixi can manage a broader range of software:

- Native executables.
- Compilers and assemblers.
- Build tools.
- Shared libraries.
- Scientific computing libraries.
- Language runtimes.
- Python and cross-language dependencies.

Conceptually, Pixi extends the idea of a virtual environment beyond a single programming language.

It fills the gap between language-specific dependency management and full containerisation.

### Installing Pixi through Mise

Pixi becomes another tool in the global toolbox.

```bash
mise use -g pixi@latest
```

This follows the same pattern as installing uv or pnpm.

Mise manages Pixi itself. Pixi manages the project's environment.

### Creating a native development environment

Instead of installing NASM and Make into the host operating system, I can declare them inside a project.

```bash
mkdir native-experiment
cd native-experiment

pixi init --platform linux-64
pixi add nasm make
```

This creates a configuration similar to:

```toml
# pixi.toml

[workspace]
name = "native-experiment"
channels = ["conda-forge"]
platforms = ["linux-64"]

[dependencies]
nasm = "*"
make = "*"

[tasks]
check = "nasm --version && make --version"
```

The wildcard requirements simplify this example. Pixi may generate narrower version constraints when dependencies are added, while the lockfile captures the resolved package versions and builds.

The resulting environment resembles a Python virtual environment:

```text
native-experiment/
├── pixi.toml
├── pixi.lock
└── .pixi/
    └── envs/
        └── default/
            ├── bin/
            ├── lib/
            └── include/
```

Commands can be executed within this environment:

```bash
pixi run --locked nasm --version
pixi run --locked make --version
pixi run --locked check
```

Alternatively, I can enter an activated shell:

```bash
pixi shell --locked
```

Inside the shell, the native tools are available directly:

```bash
nasm --version
make --version
```

When the experiment is complete:

```bash
exit
```

There is no need to uninstall the development tools from Ubuntu.

For a complete llm.asm build, the required GNU linker and any additional build dependencies must also be declared. Conda-forge's native toolchain packages may expose platform-prefixed executables, so their compatibility with the Makefile must be verified.

This example demonstrates the environment management approach rather than claiming a completed llm.asm build.

### A familiar package management experience

| Operation | uv | pnpm | Pixi |
|---|---|---|---|
| Initialise | `uv init` | `pnpm init` | `pixi init` |
| Add dependency | `uv add` | `pnpm add` | `pixi add` |
| Remove dependency | `uv remove` | `pnpm remove` | `pixi remove` |
| Restore | `uv sync --locked` | `pnpm install --frozen-lockfile` | `pixi install --locked` |
| Execute | `uv run` | `pnpm exec` | `pixi run` |
| Update | `uv lock --upgrade` | `pnpm update` | `pixi update` |
| Temporary utility | `uvx` | `pnpm dlx` | `pixi exec` |
| Manifest | `pyproject.toml` | `package.json` | `pixi.toml` |
| Lockfile | `uv.lock` | `pnpm-lock.yaml` | `pixi.lock` |
| Local environment | `.venv/` | `node_modules/` | `.pixi/` |

The three package managers have different capabilities, but their operational models are remarkably similar.

Pixi does not replace uv or pnpm. It extends the architecture into areas where language-specific dependency managers are insufficient.

## 5. One Environment, One Owner

Introducing Pixi creates potential overlap.

Mise can install native executables. Pixi can manage Python. uv can download Python interpreters. Homebrew can install all three.

This does not mean that every tool should manage everything it is capable of managing.

I return to the original principle:

**One responsibility, one owner.**

| Requirement | Preferred owner |
|---|---|
| Personal command-line utility | Mise |
| Standalone language runtime | Mise |
| Python application dependencies | uv |
| JavaScript dependencies | pnpm |
| Rust dependencies | Cargo |
| Native build dependencies | Pixi |
| Python tightly coupled with native libraries | Pixi |
| Host-level software | Homebrew / APT |
| Isolated applications and services | Podman |

For example, FFmpeg could legitimately exist in three different scopes:

- A personal FFmpeg CLI managed through Mise.
- An application-specific FFmpeg dependency declared in Pixi.
- A production FFmpeg executable included in a container image.

These installations have different purposes and lifecycles.

The objective is not to prevent multiple versions from existing on the same machine. It is to ensure that every installation has a clearly defined owner.

### Python-first environment

For an ordinary Python application, I would continue using uv.

```text
Mise
└── Python + uv
    └── .venv/
        └── Python dependencies
```

The existing `pyproject.toml` and `uv.lock` remain the source of truth.

### Native-first or polyglot environment

For scientific computing or software where Python and native libraries are tightly coupled, Pixi can own the complete environment.

```text
Mise
└── Pixi
    └── .pixi/
        ├── Python interpreter
        ├── Python packages
        ├── Native libraries
        └── Native executables
```

For example:

```toml
[workspace]
name = "scientific-computing"
channels = ["conda-forge"]
platforms = ["linux-64", "osx-arm64"]

[dependencies]
python = "3.13.*"
numpy = "*"
ffmpeg = "*"

[pypi-dependencies]
rich = "*"
```

Pixi manages both the Conda and PyPI dependencies as part of its workspace resolution.

I would not simultaneously create a competing uv-managed `.venv` for this application.

### Mixed environments

Different components within a repository can still have independent environments.

```mermaid
flowchart TD
    R["Polyglot Repository"]

    R --> B["Python Backend"]
    R --> F["TypeScript Frontend"]
    R --> N["Native Component"]

    B --> U["uv"]
    F --> P["pnpm"]
    N --> X["Pixi"]

    U --> V[".venv"]
    P --> J["node_modules"]
    X --> E[".pixi"]

    B -. Explicit interface .-> N

    classDef python fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef js fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef native fill:#cffafe,stroke:#0891b2,color:#164e63

    class B,U,V python
    class F,P,J js
    class N,X,E native
```

A Python backend can invoke an independently built native executable or communicate with a native service through a documented interface.

If native libraries must be loaded directly into the Python process, their ABI and library resolution requirements need to be coordinated. A single Pixi-owned environment may be the simpler solution in that situation.

The principle is not one package manager per repository.

It is **one owner per dependency environment**.

## 6. The Complete Development Architecture

With native dependency management included, the architecture extends beyond its original Python and JavaScript foundations.

```mermaid
flowchart TD
    D["Human Developer / AI Agent / CI"]

    M["Mise<br/>Toolchain Selection and Task Orchestration"]

    D --> M

    subgraph DEP["Project Dependency Management"]
        U["uv<br/>Python"]
        P["pnpm<br/>JavaScript"]
        C["Cargo / Go Modules / Others<br/>Language Ecosystems"]
        X["Pixi<br/>Native and Polyglot"]
    end

    M --> U
    M --> P
    M --> C
    M --> X

    W["Application Workspace<br/>Source / Manifests / Lockfiles / Tests"]

    U --> W
    P --> W
    C --> W
    X --> W

    CFG["Application Configuration<br/>dotenv / Secret Providers"] --> W

    W --> N["Native Execution"]
    W --> O["Podman<br/>Containerised Execution"]

    N --> H
    O --> H

    H["Host Platform<br/>OS / Drivers / System Services"]

    H --> HW["Hardware"]

    W --> CI["CI / Validation"]
    CI --> A["Build Artifacts"]
    A --> R["Package / OCI Registries"]

    D -. Native commands .-> DEP

    classDef control fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef native fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef workspace fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef host fill:#f1f5f9,stroke:#64748b,color:#0f172a

    class M control
    class U,P,C,X native
    class W workspace
    class H,HW host
```

This is a responsibility model rather than a mandatory execution pipeline.

A project does not need to use every component.

### Responsibility matrix

| Layer | Responsibility | Preferred owner | Development contract |
|---|---|---|---|
| L0 — Host | Operating system and foundational software | Homebrew / APT | `Brewfile`, OS configuration |
| L1 — Toolchain | Language runtimes and standalone tools | Mise | Native version files, `mise.toml` |
| L2 — Language | Language-specific dependencies | uv / pnpm / Cargo / others | Native manifests and locks |
| L2 — Native | Native binaries and libraries | Pixi | `pixi.toml`, `pixi.lock` |
| L3 — Configuration | Application configuration and credentials | dotenv / Secret providers | `.env.example`, configuration schema |
| L4 — Execution | Runtime and service isolation | Podman / VM | `Containerfile`, `compose.yaml` |
| L5 — Automation | Build, test and release workflows | Mise tasks / CI | Task definitions, workflow YAML |
| L6 — Distribution | Packages, images and artifacts | Registries | Release versions, digests |

The architecture now describes the complete software lifecycle, from installing development tools to producing and distributing executable artifacts.

Each layer can evolve independently.

## 7. Stable Host, Rolling Toolbox, Pinned Workspace

The original philosophy separated personal development tools from project-specific dependencies.

I now extend it into five independently managed scopes.

```mermaid
flowchart TD
    A["Stable Host<br/>Operating System and Foundational Software"]
    B["Rolling Toolbox<br/>Personal Development Tools"]
    C["Pinned Workspace<br/>Project Manifests and Lockfiles"]
    D["Runtime Infrastructure<br/>Containers and Services"]
    E["Persistent State<br/>Databases, Volumes and Application Data"]

    A --> B
    B --> C
    C -. Uses when required .-> D
    D --> E

    classDef host fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef toolbox fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef workspace fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef runtime fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef state fill:#fef3c7,stroke:#d97706,color:#78350f

    class A host
    class B toolbox
    class C workspace
    class D runtime
    class E state
```

### Scope A — Stable Host

The host operating system contains the software necessary to operate the machine:

- Kernel and hardware drivers.
- Networking and SSH.
- Foundational system utilities.
- System services.
- Mise and container runtime infrastructure.

On macOS, Homebrew manages much of the foundational software.

On Ubuntu, APT serves a similar role alongside other supported OS installation mechanisms.

A clean host does not mean an empty host. Necessary runtime libraries, drivers and system prerequisites still belong here.

### Scope B — Rolling Toolbox

Mise manages personal development tools.

```text
~/.config/mise/config.toml
```

These tools can evolve independently of the requirements declared by individual projects.

The global toolbox is personal, convenient and replaceable.

### Scope C — Pinned Workspace

Each project declares its own development environment through native manifests, version files and lockfiles.

```text
project/
├── .python-version
├── .node-version
├── pyproject.toml
├── uv.lock
├── package.json
├── pnpm-lock.yaml
├── pixi.toml
├── pixi.lock
└── mise.toml
```

Not every project needs every file.

Generated environments are reconstructed from these declarations rather than manually preserved.

### Scope D — Runtime Infrastructure

Databases, message brokers, object stores and supporting services have their own lifecycle.

They can be described through:

```text
Containerfile
compose.yaml
```

Podman manages the containerised execution environment without requiring the application itself to be containerised.

### Scope E — Persistent State

Persistent data must be treated separately from disposable development environments.

A Python virtual environment can be rebuilt. A container image can be rebuilt. A database containing irreplaceable information cannot necessarily be reconstructed.

Database volumes, model weights, datasets and user-generated content need independent storage, backup and retention policies.

| Scope | Lifecycle |
|---|---|
| Host OS | Maintain and secure |
| Global toolbox | Upgrade independently |
| Project declarations | Version-control and review |
| Generated environments | Rebuild and replace |
| Runtime infrastructure | Start, stop and redeploy |
| Persistent state | Preserve and back up |

Separating these lifecycles reduces unnecessary coupling between the application, its development environment and the machine on which it runs.

## 8. Environment Management as a Lifecycle

A development environment should not be something that must be preserved indefinitely.

It should be something that can be reconstructed.

I divide environment management into seven operations:

```mermaid
flowchart LR
    A["Declare"] --> B["Resolve"]
    B --> C["Lock"]
    C --> D["Materialise"]
    D --> E["Execute"]
    E --> F["Validate"]

    F --> G{"Update required?"}
    G -->|Yes| A
    G -->|No| E

    D -. Disposable .-> H["Remove"]
    H -->|Restore from lock| D

    classDef source fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef execution fill:#dcfce7,stroke:#16a34a,color:#14532d

    class A,B,C source
    class D,E,F execution
```

The manifest declares what the project needs.

The dependency resolver determines compatible versions.

The lockfile records the resolved dependencies.

The package manager materialises the environment.

The application executes within the environment.

Tests validate that the environment actually works.

The environment can subsequently be removed and restored.

### Environment maintenance

| Scope | Restore | Update | Remove |
|---|---|---|---|
| Global toolbox | `mise install` | `mise upgrade --global` | `mise unuse -g` |
| Python | `uv sync --locked` | `uv lock --upgrade`, then sync | `.venv/` |
| JavaScript | `pnpm install --frozen-lockfile` | `pnpm update` | `node_modules/` |
| Native | `pixi install --locked` | `pixi update` | `.pixi/` |
| Rust | `cargo build --locked` | `cargo update` | `cargo clean` |
| Go | `go build -mod=readonly ./...` | Reviewed module updates | Generated build artifacts |
| Containers | `podman compose up` | Reviewed image updates | `podman compose down` |

These operations are examples of the lifecycle rather than identical semantics across package managers.

Mise restoration assumes the relevant configuration exists. Removing a Mise declaration does not necessarily remove its installed files.

Go's `go.sum` verifies module content but is not equivalent to a conventional dependency lockfile. Go uses its own module selection rules.

Shared package caches can also exist outside the project. Removing a local environment does not necessarily remove all cached files.

Container removal must preserve persistent volumes unless data deletion has been explicitly requested.

The important outcome is that generated environments are replaceable.

## 9. Environment Selection and Activation

Installing the correct dependencies is only half of the problem.

The other half is ensuring that the correct environment is selected when executing commands.

Part 1 introduced directory-aware toolchain selection through Mise's shell activation:

```bash
eval "$(mise activate zsh)"
```

For Bash on Ubuntu:

```bash
eval "$(mise activate bash)"
```

Once activated, Mise can select the applicable tools when entering a repository.

However, different package managers have different environment activation models.

| Tool | Environment selection |
|---|---|
| Mise | Directory-aware toolchain selection |
| uv | `uv run` or activated `.venv` |
| pnpm | Project scripts and `pnpm exec` |
| Pixi | `pixi run` or `pixi shell` |
| Cargo | Project manifest and selected Rust toolchain |
| Go | Module context and selected Go toolchain |
| Podman | Explicit container execution |

Mise selects the toolchain. The project package manager selects or prepares the dependency environment.

These responsibilities should remain separate.

### Interactive development

For an ordinary Python project, the existing Mise integration can activate the uv-managed virtual environment once it exists.

```bash
cd python-project
uv sync --locked

python main.py
```

This assumes the shell integration and `python.uv_venv_auto` configuration described in Part 1.

For a Pixi-managed environment:

```bash
cd native-project
pixi install --locked
pixi shell --locked

make
```

The environment is explicitly activated within the Pixi shell.

I prefer not to automatically stack a uv environment and a Pixi environment on top of one another. Doing so can create ambiguity around interpreter selection, executable lookup and shared library resolution.

### Non-interactive execution

AI agents, CI pipelines and remote execution tools should not assume that an interactive shell has already activated the correct environment.

Explicit execution is preferable.

```bash
uv run --locked python main.py
pnpm exec tsc
pixi run --locked make
cargo test --locked
go test -mod=readonly ./...
```

Where Mise is responsible for selecting the required tools:

```bash
mise exec -- pixi run --locked make
```

The explicit prefix is useful in automated environments, even though it is unnecessary for every interactive command.

### Multiple environments within one workspace

Pixi can also describe multiple named environments within a single workspace.

For example:

```toml
[workspace]
name = "data-application"
channels = ["conda-forge"]
platforms = ["linux-64", "osx-arm64"]

[dependencies]
python = "3.13.*"
numpy = "*"

[feature.test.dependencies]
pytest = "*"

[feature.dev.dependencies]
ruff = "*"

[environments]
default = []
test = ["test"]
dev = ["test", "dev"]
```

The appropriate environment can be selected explicitly:

```bash
pixi install --locked -e dev

pixi run --locked -e test pytest
pixi run --locked -e dev ruff check .
```

This separates application, testing and development requirements without requiring multiple manually maintained installations.

The same approach can be extended to platform-specific or hardware-specific environments where compatible packages are available.

The broader principle is:

**Convenience for interactive developers. Explicitness for automated execution.**

## 10. Progressive Isolation

Containers are useful, but I do not believe every development task needs to run inside a container.

Equally, a language-specific virtual environment cannot solve every native dependency or runtime isolation problem.

Different workloads require different boundaries.

I call this approach **Progressive Isolation**.

```mermaid
flowchart TD
    L0["Level 0 — Toolchain Selection<br/>Mise"]
    L1["Level 1 — Language Dependency Separation<br/>uv / pnpm / Cargo"]
    L2["Level 2 — Native Environment Separation<br/>Pixi"]
    L3["Level 3 — Container Isolation<br/>Podman"]
    L4["Level 4 — Machine Isolation<br/>QEMU / KVM / Virtual Machines"]

    L0 --> L1
    L1 --> L2
    L2 --> L3
    L3 --> L4

    classDef tool fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef language fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef native fill:#cffafe,stroke:#0891b2,color:#164e63
    classDef container fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef machine fill:#dcfce7,stroke:#16a34a,color:#14532d

    class L0 tool
    class L1 language
    class L2 native
    class L3 container
    class L4 machine
```

| Level | Boundary | Example |
|---|---|---|
| 0 | Toolchain versions | Multiple Python or Node.js versions |
| 1 | Language dependency graph | Python CLI, TypeScript application |
| 2 | Native dependency environment | NASM, CMake, FFmpeg, scientific libraries |
| 3 | Processes, filesystem and userspace | PostgreSQL, Redis, microservices |
| 4 | Guest operating system and kernel | Kernel experiments, alternative operating systems |

These levels represent different capabilities rather than mandatory sequential stages or quantified security ratings.

Mise, uv, pnpm and Pixi provide dependency separation, not security sandboxes.

Containers introduce stronger runtime boundaries, although their security depends on configuration, privileges, mounts and the host kernel.

Virtual machines provide a separate guest kernel and can establish a stronger isolation boundary when appropriately configured.

The goal is to select the minimum environment boundary that satisfies the workload's compatibility, reproducibility and security requirements.

## 11. Podman as an Optional Execution Backend

Podman extends the architecture beyond package management.

It allows supporting services and applications to run in containerised environments without forcing every development task into a container.

I retain the Mode A+ approach introduced in Part 1 and place it within three execution models.

### Mode A — Native Development

```mermaid
flowchart LR
    M["Mise"] --> P["Native Package Manager"]
    P --> A["Application"]
    A --> H["Host OS"]
```

Suitable for:

- CLI applications.
- Libraries.
- Static websites.
- Native computing experiments.
- Rapid prototyping.

The application runs directly on the host, with its dependencies managed by the appropriate package manager.

### Mode A+ — Native Development with Containerised Infrastructure

```mermaid
flowchart LR
    subgraph HOST["Native Development"]
        F["Frontend — pnpm"]
        B["Backend — uv"]
        N["Native Component — Pixi"]

        F --> B
        B --> N
    end

    subgraph POD["Podman Infrastructure"]
        DB[(PostgreSQL)]
        R[(Redis)]
        S["Supporting Services"]
    end

    B --> DB
    B --> R
    B --> S

    classDef native fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef service fill:#dcfce7,stroke:#16a34a,color:#14532d

    class F,B,N native
    class DB,R,S service
```

This remains my preferred mode for many full-stack applications.

The frontend, backend and native components run directly on the host, while supporting infrastructure runs inside containers.

This preserves a lightweight development feedback loop while keeping infrastructure independently managed.

An illustrative `compose.yaml` might contain:

```yaml
services:
  postgres:
    image: docker.io/library/postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: app
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

  redis:
    image: docker.io/library/redis:7
    ports:
      - "127.0.0.1:6379:6379"

volumes:
  postgres-data:
```

The image tags are illustrative development selections, not immutable production pins. Production-like environments should record reviewed image digests and appropriate security configuration.

Redis is ephemeral in this example and is exposed only on the host loopback interface. Persistent or security-sensitive deployments require additional configuration.

Start the supporting services:

```bash
podman compose up -d
```

Stop them:

```bash
podman compose down
```

The application can continue using ordinary native commands.

```bash
uv run --locked python main.py
```

Podman's Compose command requires a compatible external Compose provider.

### Mode B — Fully Containerised Execution

```mermaid
flowchart TD
    D["Developer / CI"]

    subgraph POD["Podman Environment"]
        F["Frontend Container"]
        B["Backend Container"]
        N["Native Runtime"]
        DB[(Database)]

        F --> B
        B --> N
        B --> DB
    end

    D --> F
```

Suitable for:

- Integration testing.
- Deployment.
- Multi-service applications.
- Consistent Linux userspace requirements.
- OCI image distribution.

On macOS, Podman runs Linux containers through a virtual machine. On Linux, it can use the host Linux kernel directly.

This is another reason not to introduce full containerisation unnecessarily.

**Native-first does not mean container-free. It means containers are introduced deliberately.**

## 12. Choosing the Right Development Environment

The architecture is only useful if it helps developers make practical decisions.

Rather than asking which package manager is universally better, I ask what the workload actually requires.

```mermaid
flowchart TD
    A["What does the workload require?"]

    A --> Q1{"Separate kernel or guest OS?"}
    Q1 -->|Yes| VM["Virtual Machine / QEMU"]
    Q1 -->|No| Q2{"Separate userspace or service boundary?"}

    Q2 -->|Yes| C["Podman"]
    Q2 -->|No| Q3{"Native libraries or build dependencies?"}

    Q3 -->|Yes| P["Pixi"]
    Q3 -->|No| Q4{"Language-specific dependencies?"}

    Q4 -->|Yes| L["uv / pnpm / Cargo / Others"]
    Q4 -->|No| M["Mise / Host Tools"]

    classDef machine fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef container fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef native fill:#cffafe,stroke:#0891b2,color:#164e63
    classDef language fill:#ede9fe,stroke:#7c3aed,color:#312e81

    class VM machine
    class C container
    class P native
    class L language
```

This is a starting point, not a mutually exclusive decision tree.

A containerised Python application may still use uv inside its container. A native component may use Pixi alongside a containerised database.

### Practical combinations

| Project | Suggested approach |
|---|---|
| Python CLI | Mise + uv |
| React website | Mise + pnpm |
| Rust application | Mise + Cargo |
| Go microservice | Mise + Go Modules |
| Java application | Mise + Gradle / Maven |
| Assembly experiment | Mise + Pixi |
| Scientific computing | Mise + Pixi |
| Native Python application | Mise + Pixi |
| Python invoking an external native executable | Mise + uv + separate Pixi environment |
| Full-stack application | Mise + uv + pnpm + Podman |
| AI application with native libraries | Mise + Pixi + optional Podman |
| Linux-specific integration tests | Native package manager + Podman |
| Operating system experiment | Mise + native build tools + QEMU |
| WebAssembly application | Mise + ecosystem-specific build tools |

The architecture provides a collection of composable capabilities.

There is no requirement to use every tool in every project.

## 13. Reproducibility as Code

One of the most important properties of this architecture is that the development environment becomes part of the software repository.

Traditionally, a README might describe a long sequence of manual installation steps.

These steps gradually become outdated as tools evolve and developers configure their machines differently.

A declarative approach changes the responsibility of the repository.

Instead of merely documenting how to construct an environment, it contains the machine-readable declarations required to reconstruct it.

```mermaid
flowchart TD
    subgraph OLD["Traditional Approach"]
        A["Installation Documentation"]
        B["Manual Configuration"]
        C["Configured Machine"]

        A --> B --> C
    end

    subgraph NEW["Declarative Approach"]
        D["Repository Contract"]
        E["Dependency Resolution"]
        F["Reconstructed Environment"]

        D --> E --> F
    end

    C --> G["Machine-dependent State"]
    F --> H["Project-defined State"]

    classDef old fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef new fill:#dcfce7,stroke:#16a34a,color:#14532d

    class A,B,C,G old
    class D,E,F,H new
```

### The reproducibility matrix

| Concern | Declaration | Reproducibility mechanism |
|---|---|---|
| Host inventory as Code | `Brewfile`, OS configuration | Reviewed host prerequisites |
| Toolchain as Code | Native version files, `mise.toml` | Exact pins, `mise.lock` |
| Python Environment as Code | `pyproject.toml` | `uv.lock` |
| JavaScript Environment as Code | `package.json` | `pnpm-lock.yaml` |
| Native Environment as Code | `pixi.toml` | `pixi.lock` |
| Rust Environment as Code | `Cargo.toml` | `Cargo.lock` |
| Go Environment as Code | `go.mod` | Module versions and `go.sum` checksums |
| Configuration as Code | `.env.example` | Configuration contract |
| Container as Code | `Containerfile` | Pinned build inputs and base images |
| Service Topology as Code | `compose.yaml` | Pinned service images |
| Workflow as Code | `mise.toml` | Version-controlled tasks |
| CI/CD as Code | Workflow YAML | Pinned actions and tools |
| Agent Instructions as Code | `AGENTS.md` | Git history |
| Distribution as Code | Release configuration | Artifact versions and digests |

The repository should preserve the inputs to the environment, not necessarily the generated environment itself.

### Configuration and secrets

Application configuration should remain separate from dependency management.

```text
.env.example  → Shared configuration contract
.env          → Local configuration
Secret store  → Sensitive runtime values
```

For example:

```dotenv
# .env.example

APP_ENV=development
APP_PORT=8000

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=app
POSTGRES_USER=app
POSTGRES_PASSWORD=

REDIS_URL=redis://localhost:6379
```

The example documents the expected configuration without committing actual credentials.

Mise can optionally load local configuration:

```toml
[env]
_.file = ".env"
```

However, the application should still support ordinary environment variables or its documented native configuration mechanism.

Secrets should not become dependent on Mise.

### Reproducibility is not absolute

Lockfiles do not guarantee identical results across all machines.

The host operating system, CPU architecture, kernel, native ABI, hardware instruction sets and GPU drivers can all affect execution.

External services and package registries can also change or become unavailable.

Reproducibility therefore requires both declarative inputs and actual validation.

A lockfile is a contract to verify, not a substitute for testing.

## 14. The Universal Development Contract

The most valuable abstraction in this architecture is not another package manager.

It is a consistent operational interface.

Regardless of the underlying programming language, a software project usually needs to support a familiar set of operations.

| Command | Responsibility |
|---|---|
| `mise install` | Provision toolchains |
| `mise run setup` | Restore project environments |
| `mise run dev` | Start development |
| `mise run test` | Run tests |
| `mise run lint` | Validate code quality |
| `mise run format` | Format source code |
| `mise run build` | Build artifacts |
| `mise run up` | Start infrastructure |
| `mise run down` | Stop infrastructure |
| `mise run package` | Produce distributable artifacts |
| `mise run clean` | Remove generated artifacts |
| `mise run doctor` | Verify environment health |

Apart from `mise install`, these are proposed project-defined task conventions rather than universally available built-in commands.

Projects only need to implement the operations relevant to them.

```mermaid
flowchart TD
    H["Human Developer"]
    A["AI Coding Agent"]
    C["CI Pipeline"]

    H --> D
    A --> D
    C --> D

    D["Development Contract<br/>Optional Mise Tasks"]

    D --> S["setup"]
    D --> T["test"]
    D --> B["build"]
    D --> V["lint / doctor"]
    D --> P["package"]

    S --> E["Native Ecosystem Commands"]
    T --> E
    B --> E
    V --> E
    P --> E

    E --> U["uv"]
    E --> N["pnpm"]
    E --> X["Pixi"]
    E --> R["Cargo / Go"]
    E --> O["Podman"]

    classDef contract fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef native fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e

    class D contract
    class E,U,N,X,R,O native
```

A Python project's `test` task might invoke pytest.

A Rust project's `test` task might invoke Cargo.

A JavaScript project's `test` task might invoke Vitest.

The operational interface remains familiar, while the implementation remains ecosystem-native.

### Example Mise integration

For a repository with Python, TypeScript and native computing components:

```toml
# Root mise.toml

[tasks.setup]
description = "Restore project environments"
run = [
    "cd backend && mise exec -- uv sync --locked",
    "cd frontend && mise exec -- pnpm install --frozen-lockfile",
    "cd native && mise exec -- pixi install --locked"
]

[tasks.test]
description = "Run application tests"
run = [
    "cd backend && mise exec -- uv run --locked pytest",
    "cd frontend && mise exec -- pnpm test"
]

[tasks.build]
description = "Build application components"
run = [
    "cd native && mise exec -- pixi run --locked build",
    "cd frontend && mise exec -- pnpm build"
]

[tasks.up]
description = "Start supporting services"
run = "podman compose up -d"

[tasks.down]
description = "Stop supporting services"
run = "podman compose down"

[tasks.package]
description = "Build the backend container"
run = """
podman build \
    -f containers/backend.Containerfile \
    -t my-app:local .
"""

[tasks.doctor]
description = "Inspect the development environment"
run = [
    "mise doctor",
    "podman info"
]
```

Each component should preserve its native version declarations and its own applicable Mise configuration, including reviewed versions of uv, pnpm and Pixi.

The explicit `mise exec --` commands inside each component allow toolchain selection to be evaluated in that component's directory rather than assuming an interactive shell will refresh its environment after `cd`.

A real project could also use Mise's native monorepo task capabilities.

This is an illustrative task configuration, not a complete executable repository.

The developer experience becomes:

```bash
mise run setup
mise run test
mise run build
mise run up
```

But the underlying tools remain independently accessible.

```bash
cd backend
uv sync --locked
uv run --locked pytest
```

Or:

```bash
cd native
pixi install --locked
pixi run --locked build
```

No custom DevKit or mandatory proprietary CLI is necessary.

**Unify the experience, not the ecosystem.**

## 15. A Multi-Language Reference Workspace

Part 1 introduced the [hello-mise](https://github.com/cenzwong/hello-mise) repository as a reference implementation for Python and Node.js.

A natural extension would be a companion reference project called `hello-polyglot`.

Its proposed structure would be:

```text
hello-polyglot/
│
├── mise.toml
├── mise.lock
├── README.md
├── AGENTS.md
├── .env.example
├── .gitignore
├── compose.yaml
│
├── python/
│   ├── .python-version
│   ├── mise.toml
│   ├── pyproject.toml
│   ├── uv.lock
│   ├── hello.py
│   └── tests/
│
├── node/
│   ├── .node-version
│   ├── mise.toml
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── hello.mjs
│   └── tests/
│
├── rust/
│   ├── rust-toolchain.toml
│   ├── Cargo.toml
│   ├── Cargo.lock
│   └── src/
│
├── go/
│   ├── go.mod
│   ├── go.sum
│   └── main.go
│
├── native/
│   ├── mise.toml
│   ├── pixi.toml
│   ├── pixi.lock
│   ├── Makefile
│   └── hello.asm
│
├── scientific/
│   ├── mise.toml
│   ├── pixi.toml
│   ├── pixi.lock
│   └── hello.py
│
├── containers/
│   └── Containerfile
│
└── .github/
    └── workflows/
        ├── ci.yaml
        └── release.yaml
```

The proposed repository would demonstrate several independent environment models.

| Component | Demonstrates |
|---|---|
| Python | uv-managed virtual environments |
| Node.js | pnpm-managed project dependencies |
| Rust | Native Cargo toolchain and dependency management |
| Go | Go Modules and native compilation |
| Assembly | Pixi-managed native build tools |
| Scientific computing | Pixi-managed Python and native libraries |
| Containers | Podman-managed runtime infrastructure |
| CI | Reproducible environment restoration |
| Mise | Optional shared development interface |

Each component should be usable through its native tools, with or without Mise.

The native Assembly example would require an appropriate x86-64 Linux environment. Other supported platforms would run only the compatible components.

The validation criteria would be:

1. Restore each environment on a clean, compatible machine.
2. Execute and test each example using native commands.
3. Repeat using Mise tasks.
4. Remove generated environments and restore them from the committed declarations.
5. Confirm that project dependencies do not require privileged host installation.
6. Verify that the examples remain usable without Mise.

This companion repository is a proposed next step, not an already implemented or validated reference.

## 16. CI/CD and Artifact Distribution

The development contract should extend beyond the developer's machine.

A CI pipeline should consume the same declarations and execute the same project operations.

```mermaid
flowchart LR
    G["Git Repository"] --> T["Restore Toolchain"]
    T --> E["Restore Locked Environments"]
    E --> V["Test and Validate"]
    V --> B["Build"]
    B --> P["Package"]
    P --> R["Publish Artifacts"]

    classDef source fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef result fill:#dcfce7,stroke:#16a34a,color:#14532d

    class G source
    class P,R result
```

For a Mise-enabled project, the CI workflow could execute:

```bash
mise install --locked
mise run setup
mise run test
mise run build
mise run package
```

Strict Mise installation requires a valid lockfile covering the requested tools and platform.

The CI environment should not rely on a developer's global toolbox.

It should explicitly declare all build-critical dependencies and restore them using reviewed versions and lockfiles.

The pipeline can then produce different types of distributable artifacts.

| Application | Distribution artifact |
|---|---|
| Python library | Wheel / source distribution |
| JavaScript library | npm package |
| Static website | Generated HTML, CSS and JavaScript |
| Rust application | Compiled binary |
| Go application | Compiled binary |
| Native application | Platform-specific executable |
| Containerised application | OCI image |
| Scientific workload | Packaged environment or container |

The development environment is not necessarily the production environment.

NASM and Make may be required to compile an Assembly application but are not necessarily required to execute the resulting binary.

Similarly, a production container may contain only the runtime dependencies and compiled artifacts, rather than the complete development toolbox.

This separation allows the development architecture to remain rich while the distributed application remains lightweight.

## 17. Portable Workspaces Across Heterogeneous Hardware

The benefits of declarative development become increasingly apparent when working across multiple machines.

My personal computing environment includes heterogeneous hardware:

- An Apple Silicon Mac for primary development.
- A repurposed 2015 Intel MacBook Pro running Ubuntu Server.
- An HPE MicroServer for infrastructure and background workloads.

These machines have different operating systems, CPU architectures and computing capabilities.

```mermaid
flowchart TD
    G["Git Repository<br/>Source Code / Manifests / Lockfiles / Tasks"]

    G --> A
    G --> B
    G --> C

    subgraph A["Apple Silicon Mac"]
        A1["macOS ARM64"]
        A2["Mise / uv / pnpm / Pixi"]
        A3["Application Development / Local AI"]
    end

    subgraph B["MacBook Pro 2015"]
        B1["Linux x86-64"]
        B2["Mise / Pixi"]
        B3["Native Experiments / CPU Computing"]
    end

    subgraph C["HPE MicroServer"]
        C1["Linux x86-64"]
        C2["Mise / Podman"]
        C3["Infrastructure / Background Jobs"]
    end

    A --> D
    B --> D
    C --> D

    D["Shared Development Contract"]

    classDef repo fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef contract fill:#dcfce7,stroke:#16a34a,color:#14532d

    class G repo
    class D contract
```

Rather than manually installing identical software on every machine, I want the repository to describe what the project needs.

Pixi can declare its supported platforms explicitly:

```toml
[workspace]
name = "portable-computing"
channels = ["conda-forge"]
platforms = [
    "osx-arm64",
    "linux-64",
    "linux-aarch64"
]

[dependencies]
python = "3.13.*"
numpy = "*"
```

The lockfile can capture platform-specific resolutions when compatible packages are available.

Each machine reconstructs the appropriate environment locally.

This does not mean that a generated environment can simply be copied between machines.

A macOS ARM64 binary cannot necessarily run on Linux x86-64. Native libraries, hardware capabilities and operating system interfaces differ.

The distinction is important:

**Portable environments are reconstructible, not necessarily transferable.**

The goal is not to pretend that every machine is identical. It is to make the software's environment requirements explicit so that compatible machines can satisfy them.

## 18. Extending Towards Distributed Execution

A declarative development environment also establishes a foundation for distributed software execution.

This complements another experiment I have been exploring: **Software Fabric**, an SSH-based approach to executing software across multiple machines.

The two ideas solve different problems.

Declarative Development Architecture defines how an environment is provisioned and operated.

Software Fabric explores where a workload should execute.

```mermaid
flowchart TD
    A["AI Agent / Human<br/>What should be done?"]

    F["Software Fabric / SSH<br/>Where should it run?"]

    M["Mise<br/>How should it run?"]

    P["uv / pnpm / Pixi / Cargo<br/>What dependencies does it need?"]

    E["Native Execution / Podman / VM<br/>Within which boundary?"]

    H["Hardware<br/>What resources are available?"]

    A --> F
    F --> M
    M --> P
    P --> E
    E --> H

    classDef intent fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef placement fill:#cffafe,stroke:#0891b2,color:#164e63
    classDef execution fill:#dcfce7,stroke:#16a34a,color:#14532d

    class A,M intent
    class F placement
    class P,E execution
```

| Component | Question |
|---|---|
| AI agent / Human | What should be done? |
| Software Fabric / SSH | Which machine should execute it? |
| Mise | How should the task be executed? |
| uv / pnpm / Pixi / Cargo | What dependencies are required? |
| Podman / VM | What execution boundary is required? |
| Hardware | What resources are available? |

For example, if an Assembly workload requires an x86-64 Linux environment, the appropriate target could be my repurposed MacBook Pro rather than my Apple Silicon Mac.

A future remote execution workflow might conceptually look like:

```bash
ssh mbp2015 'cd ~/projects/native-experiment &&
    ~/.local/bin/mise exec -- pixi run --locked build'
```

This assumes the repository and its required tools have already been provisioned on the remote machine.

The distributed execution layer does not need to reinvent dependency management or environment provisioning. It can consume the development contract already defined by the repository.

Workload placement and environment management become separate architectural concerns.

Software Fabric remains an optional extension rather than a mandatory dependency of DDA.

## 19. A Shared Contract for Humans, AI Agents and CI

AI coding agents are increasingly capable of writing, modifying and testing software.

However, writing code is only one part of software engineering.

An agent also needs to understand how to prepare the environment, install dependencies, start services, run tests and validate its changes.

Without a clear development contract, an agent must repeatedly infer these operations from the repository.

A predictable environment reduces that uncertainty.

```mermaid
flowchart TD
    H["Human Developer"]
    A["AI Coding Agent"]
    C["CI Pipeline"]

    H --> D
    A --> D
    C --> D

    D["Repository Development Contract<br/>Manifests / Lockfiles / Tasks / AGENTS.md"]

    D --> S["Restore"]
    D --> T["Test"]
    D --> B["Build"]
    D --> E["Execute"]
    D --> P["Package"]

    S --> R
    T --> R
    B --> R
    E --> R
    P --> R

    R["Predictable Development Workflow"]

    classDef contract fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef result fill:#dcfce7,stroke:#16a34a,color:#14532d

    class D contract
    class R result
```

### AGENTS.md

The policy introduced in Part 1 can be extended to support multiple languages and environment types.

```markdown
# Development Environment Policy

- Inspect existing manifests, version declarations and lockfiles.
- Preserve ecosystem-native dependency management.
- Use Mise for toolchain selection and optional task orchestration.
- Use uv for Python and pnpm for JavaScript unless the project
  declares a different environment owner.
- Use Pixi for project-specific native and polyglot dependencies.
- Assign one owner to each dependency environment.
- Do not create competing virtual environments.
- Prefer native execution when appropriate.
- Use Podman for supporting infrastructure or container isolation.
- Restore locked dependencies in CI and automated workflows.
- Do not assume interactive shell activation.
- Declare every build-critical dependency.
- Do not install project dependencies into the host operating
  system without explicit approval.
- Do not modify global tooling or system configuration
  without approval.
- Review new dependencies and preserve supply-chain checks.
- Never commit secrets or generated dependency environments.
- Treat persistent data independently from disposable environments.
- Validate changes using the project's documented tests.
- Report failed or unexecuted checks accurately.
```

The objective is not to force an AI agent to use every tool.

It is to make the environment's ownership and operating procedures explicit.

Humans, agents and CI pipelines should be able to operate against the same development contract.

## 20. Optional Ecosystem Extensions

The architecture should remain extensible without accumulating mandatory dependencies.

Additional tools can be introduced when a project needs capabilities that the core stack does not provide.

| Capability | Optional tooling | When to introduce |
|---|---|---|
| Secret management | SOPS + age / OS keychain | Sensitive configuration |
| Code quality automation | prek / pre-commit | Shared quality standards |
| Dependency maintenance | Renovate | Automated dependency updates |
| CI/CD | GitHub Actions | Automated validation and releases |
| Artifact management | Package registries / OCI registries | Software distribution |
| Infrastructure provisioning | OpenTofu | Cloud infrastructure |
| Host configuration | Ansible | Managing multiple machines |
| Persistent container services | Podman Quadlet | Long-running Linux services |
| Remote execution | SSH / Software Fabric | Distributed workloads |
| Machine isolation | QEMU / KVM | Separate guest systems |
| Declarative operating systems | NixOS | Host-level reproducibility |
| Cluster orchestration | Kubernetes | Multi-node operational requirements |
| Large-scale build orchestration | Bazel | Complex build graphs |

These are optional capabilities rather than components that every project should adopt.

For example, Git hooks and CI workflows can share the same native test commands. Ansible can configure foundational software across several machines. Quadlet can manage persistent Podman services on a Linux server.

There is no reason to introduce Kubernetes, Bazel or NixOS into a small project simply because they offer more sophisticated capabilities.

The complexity of the development architecture should grow with the requirements of the software.

## 21. Supply-Chain Security and Maintenance

A rolling toolbox and a pinned workspace have different security and maintenance requirements.

Personal tools can evolve, but project updates should be reviewed deliberately.

```bash
# Review personal tool upgrades
mise upgrade --global --dry-run

# Apply personal tool upgrades
mise upgrade --global
```

Project dependency updates should be handled independently:

```bash
uv lock --upgrade
pnpm update
pixi update
cargo update
```

After updating, review the lockfile changes and run the appropriate tests.

A release-age policy can help avoid immediately adopting newly published dependencies:

```toml
[settings]
minimum_release_age = "24h"
```

However, the original cautions from Part 1 still apply.

Mise's release-age policy does not automatically govern every downstream package manager, and its behaviour varies by backend and lockfile state.

uv, pnpm, Pixi and other package managers require their own appropriate source, integrity and dependency review policies.

A lockfile records dependency resolution. It does not establish that every dependency is trustworthy.

Repository configuration, activation scripts, build scripts and Mise tasks can execute code with the user's privileges. They should be reviewed before trusting an unfamiliar repository.

This is particularly important when AI agents can install dependencies or execute software autonomously.

A clean host reduces configuration drift, but it is not a security sandbox.

Untrusted workloads require an appropriately configured isolation boundary, limited credentials and controlled access to host resources.

## 22. The Seven Principles of Declarative Development Architecture

The original idea of Rolling Toolbox, Pinned Workspace has now evolved into seven broader principles.

### 01 — Rolling Toolbox

**Global tools can evolve.**

Personal development tools should be maintained independently of individual projects.

Mise provides a consistent toolbox management experience without becoming an undeclared application dependency.

### 02 — Pinned Workspace

**Project dependencies must be reproducible.**

Each repository should declare its required toolchains, dependency manifests and resolved versions where the ecosystem supports locking.

Generated environments should be reconstructible rather than manually preserved.

### 03 — Clean Host

**Keep project-specific dependencies away from the operating system.**

The host should primarily contain the software necessary to operate the machine.

Application dependencies, native build tools and experimental environments should remain project-local wherever practical.

Pixi extends this principle beyond language-specific virtual environments.

### 04 — Native First

**Run directly whenever practical.**

Native execution should remain the default when it satisfies the application's compatibility, portability and security requirements.

Avoid introducing unnecessary infrastructure into simple development workflows.

### 05 — Progressive Isolation

**Introduce containers or virtual machines only when justified.**

Toolchain selection, language dependencies, native environments, containers and virtual machines address different requirements.

Choose the appropriate boundary rather than applying the same isolation model to every workload.

### 06 — Standard Interfaces

**Preserve ecosystem-native manifests and commands.**

Do not replace mature package managers or invent proprietary configuration formats without a compelling reason.

Mise should enhance the developer experience while keeping the underlying tools independently accessible.

### 07 — Agent Ready

**Humans, AI agents and CI share the same development interface.**

Development environments should be declarative, reproducible and machine-operable.

A repository should communicate how to restore, execute, test, build and package the software it contains.

```mermaid
flowchart TD
    A["01 — Rolling Toolbox"]
    B["02 — Pinned Workspace"]
    C["03 — Clean Host"]
    D["04 — Native First"]
    E["05 — Progressive Isolation"]
    F["06 — Standard Interfaces"]
    G["07 — Agent Ready"]

    A --> X
    B --> X
    C --> X
    D --> X
    E --> X
    F --> X
    G --> X

    X["Declarative Development Architecture"]

    X --> Y["Reproducible Environments"]
    X --> Z["Portable Execution"]
    X --> W["Predictable Collaboration"]
    X --> V["Independent Tool Lifecycles"]

    classDef principle fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef architecture fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef outcome fill:#dcfce7,stroke:#16a34a,color:#14532d

    class A,B,C,D,E,F,G principle
    class X architecture
    class Y,Z,W,V outcome
```

## Conclusion

In Part 1, I started by exploring an all-in-one management experience for Python and JavaScript development.

Part 2 extends that experience across programming languages, native dependencies, runtime isolation, heterogeneous hardware and automated software engineering.

The complete architecture can be summarised as follows:

```text
Homebrew / APT
    → Maintain the host machine

Mise
    → Manage and select the rolling toolbox

uv / pnpm / Cargo / Other Language Managers
    → Manage language-specific dependencies

Pixi
    → Manage native and polyglot environments

Podman / Virtual Machines
    → Provide appropriate execution boundaries

Git
    → Preserve the development contract

CI / Registries
    → Validate and distribute software

Software Fabric / SSH
    → Optionally extend execution across machines
```

The most important outcome is that I do not need to develop another package manager, DevKit or custom abstraction framework.

I only need to define a **Development Contract** and allow existing tools to cooperate.

As AI agents become capable of writing software faster than humans can review it, development environments must also evolve.

They need to move away from manually configured machines towards declarative, reproducible and machine-operable workspaces.

This is the broader philosophy I call **Declarative Development Architecture (DDA)**.

A development machine should no longer be the only place where a project's environment exists.

The repository should describe what the software needs, how its environment can be reconstructed, how its tasks should be executed and how its output should be validated.

The implications extend beyond dependency management.

The machine becomes a replaceable execution host.

The workspace becomes a reconstructible environment.

The toolchain becomes independently manageable.

The execution boundary becomes selectable.

The development contract becomes a shared interface for humans, AI agents and CI.

> We do not need another universal package manager. We need a universal development contract.

Unify the experience, not the ecosystem.

**Rolling Toolbox. Pinned Workspace. Clean Host. Portable Execution.**

## References

### Previous article and reference implementation

- [Part 1 — Rolling Toolbox, Pinned Workspace](https://cenz.hashnode.dev/rolling-toolbox-pinned-workspace)
- [Hello Mise — Python and Node.js Reference Repository](https://github.com/cenzwong/hello-mise)

### Toolchain and environment management

- [Mise](https://mise.jdx.dev/)
- [Mise — Core Tools](https://mise.jdx.dev/core-tools.html)
- [Mise — Version Requests and Idiomatic Version Files](https://mise.jdx.dev/dev-tools/versions.html)
- [Mise — Lockfiles](https://mise.jdx.dev/dev-tools/mise-lock.html)
- [Mise — Monorepo Tasks](https://mise.jdx.dev/tasks/monorepo.html)
- [uv — Locking and Syncing](https://docs.astral.sh/uv/concepts/projects/sync/)
- [pnpm](https://pnpm.io/)
- [Pixi](https://pixi.sh/)
- [Pixi — Manifest Reference](https://pixi.sh/latest/reference/pixi_manifest/)
- [Pixi — Environment Execution](https://pixi.sh/latest/reference/cli/pixi/run/)
- [Conda-forge](https://conda-forge.org/)

### Containers and native computing

- [Podman](https://podman.io/)
- [Podman Compose](https://docs.podman.io/en/latest/markdown/podman-compose.1.html)
- [Podman Machine](https://docs.podman.io/en/latest/markdown/podman-machine.1.html)
- [llm.asm — Assembly LLM Inference Engine](https://github.com/alesha-pro/llm.asm)
- [QEMU](https://www.qemu.org/)
- [Open Container Initiative](https://opencontainers.org/)

### Optional ecosystem extensions

- [Ansible](https://www.ansible.com/)
- [OpenTofu](https://opentofu.org/)
- [Renovate](https://docs.renovatebot.com/)
- [SOPS](https://getsops.io/)
- [NixOS](https://nixos.org/)
