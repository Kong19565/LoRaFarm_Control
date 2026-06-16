---
name: auto-web-testing
description: Automated E2E & Component Testing for web applications. Use when generating test suites with Playwright, Cypress, Vitest, or Jest, and ensuring critical user flows are verified.
---

# Automated Web Testing

This skill guides the creation and maintenance of comprehensive test suites to ensure application reliability and prevent regressions.

## Testing Strategy

- **Component Testing**: Verifying individual UI components in isolation (e.g., using Vitest or Jest with React Testing Library).
- **Integration Testing**: Ensuring different parts of the system work together correctly.
- **E2E Testing**: Simulating real user flows across the entire stack (e.g., using Playwright or Cypress).

## Workflow

1. **Identify Critical Flows**: Define the most important user paths (e.g., login, checkout, data submission).
2. **Generate Test Boilerplate**: Setup the necessary testing configuration and base files.
3. **Write Tests with Features**: Develop tests alongside the implementation of new features.
4. **Validation**: Run the tests to ensure the implementation meets the requirements and doesn't break existing functionality.

## Guidelines

- **Mocking**: Use mocks for external APIs and services to ensure tests are fast and deterministic.
- **Coverage**: Aim for high coverage of business logic and critical UI interactions.
- **Readability**: Write clear, descriptive test cases that explain what is being tested and why.
- **CI/CD Integration**: Ensure tests can be easily run in automated pipelines.
