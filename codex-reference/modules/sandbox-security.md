# Sandbox & Security Architecture

> Source: `codex/codex-rs/sandboxing/` + `codex/codex-rs/linux-sandbox/`

## Overview

The sandboxing module provides OS-level isolation for tool execution, with platform-specific implementations (Landlock for Linux, Seatbelt for macOS).

## Module Structure

```
codex-rs/sandboxing/src/
├── lib.rs                 # Module exports
├── sandbox.rs             # Sandbox trait
├── seatbelt.rs            # macOS Seatbelt implementation
├── landlock.rs            # Linux Landlock implementation
└── ...

codex-rs/linux-sandbox/src/
├── lib.rs                 # Linux-specific sandbox
└── ...
```

## Key Components

### 1. Sandbox Trait (`sandbox.rs`)

Platform-agnostic sandbox interface:

```rust
pub trait Sandbox: Send + Sync {
    /// Apply sandbox restrictions to current process
    fn apply(&self) -> Result<()>;
    
    /// Check if command is allowed
    fn check_command(&self, cmd: &str) -> SandboxResult;
    
    /// Get sandbox status
    fn status(&self) -> SandboxStatus;
}

pub enum SandboxResult {
    Allowed,
    Denied(String),
    NeedsApproval,
}
```

### 2. macOS Seatbelt (`seatbelt.rs`)

Uses Apple's Seatbelt sandbox profile:

```rust
pub struct SeatbeltSandbox {
    profile: SeatbeltProfile,
    allowed_paths: Vec<PathBuf>,
    denied_operations: Vec<String>,
}

impl Sandbox for SeatbeltSandbox {
    fn apply(&self) -> Result<()> {
        // Generate Seatbelt profile
        let profile = self.generate_profile();
        // Apply via sandbox-exec
        self.apply_profile(&profile)
    }
}
```

### 3. Linux Landlock (`landlock.rs`)

Uses Linux Landlock LSM for filesystem isolation:

```rust
pub struct LandlockSandbox {
    rules: Vec<LandlockRule>,
    allowed_paths: Vec<PathBuf>,
}

impl Sandbox for LandlockSandbox {
    fn apply(&self) -> Result<()> {
        // Create Landlock ruleset
        let ruleset = self.create_ruleset();
        // Apply filesystem restrictions
        ruleset.apply()?;
        Ok(())
    }
}
```

## Platform Strategy

```
Sandbox::new()
    |
    +-- Linux  → LandlockSandbox
    |           - Filesystem isolation
    |           - Network restrictions
    |           - Process restrictions
    |
    +-- macOS  → SeatbeltSandbox
    |           - sandbox-exec profile
    |           - Path restrictions
    |           - Network restrictions
    |
    +-- Windows → (basic restrictions)
    |           - Job objects
    |           - Path restrictions
    |
    +-- Fallback → NoSandbox
                - Pattern-based filtering only
```

## Integration with Execution Policy

```
Command execution request
        |
        v
ExecutionPolicy::check_command()
        |
        +-- DENIED → Return error
        +-- NEEDS_APPROVAL → Guardian::request_approval()
        +-- ALLOWED → Continue
                |
                v
        Sandbox::apply()
                |
                v
        Execute command in sandboxed environment
                |
                v
        Return result
```

## Course Mapping

| Course | Sandbox Concept | Source File |
|--------|----------------|-------------|
| s06 | Sandbox basics | `sandbox.rs` |
| s06 | macOS Seatbelt | `seatbelt.rs` |
| s06 | Linux Landlock | `landlock.rs` |
| s11 | Execution policy | `execpolicy/` |

## Implementation Differences

| Aspect | Codex (Rust) | Teaching (Python) |
|--------|-------------|-------------------|
| Isolation | OS-level | Pattern filtering |
| Linux | Landlock LSM | N/A |
| macOS | Seatbelt | N/A |
| Network | OS firewall | N/A |
| Process | cgroups/rlimit | resource module |
