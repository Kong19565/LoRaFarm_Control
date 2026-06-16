---
name: code-security-audit
description: Rigorous Code Verification & Security Audit. Use when auditing code for logic bugs, security vulnerabilities (OWASP Top 10), performance bottlenecks, and ensuring proper TypeScript typing.
---

# Code Security & Quality Audit

This skill provides a framework for auditing and verifying code to ensure it is secure, performant, and maintainable.

## Audit Focus Areas

- **Security (OWASP Top 10)**: Checking for injection, broken authentication, sensitive data exposure, etc.
- **Logic Bugs**: Identifying edge cases, race conditions, and incorrect state transitions.
- **Performance**: Detecting unnecessary re-renders, slow database queries, or memory leaks.
- **TypeScript Integrity**: Ensuring strict typing, avoiding `any`, and proper error handling.

## Audit Checklist

1. **Input Validation**: Are all user inputs sanitized and validated?
2. **Authentication/Authorization**: Are protected routes and actions properly secured?
3. **Data Handling**: Is sensitive data encrypted or masked? Are `.env` files protected?
4. **Error Handling**: Are errors caught and handled gracefully without leaking system info?
5. **Dependency Audit**: Are there any known vulnerabilities in the used packages?
6. **Performance Profiling**: Are there any obvious bottlenecks in the code logic?

## Refactoring Guidelines

- Follow "Clean Code" principles.
- Modularize logic into testable functions and hooks.
- Use descriptive naming and provide concise, meaningful comments where necessary.
- Ensure 100% type safety in TypeScript.
