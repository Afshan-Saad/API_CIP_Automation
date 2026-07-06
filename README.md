# API Automation and Performance Project

This starter project is aligned with REST API automation and performance testing workflows, using a simple Node.js setup with Jest, Supertest, Axios, and Autocannon.

## What is included

- A lightweight Express API for smoke tests
- A reusable Axios client for REST API automation
- A performance script for simple load testing

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the automated tests:
   ```bash
   npm test
   ```
3. Run a basic performance check:
   ```bash
   npm run perf
   ```

## Notes

For real-world use with the Sauce Labs TestFairy REST API, provide your API key via the environment variable `TESTFAIRY_API_KEY` and update the client configuration in [src/apiClient.js](src/apiClient.js).

## E2E Test Result

- `tests/e2e-flow.test.js` executed successfully
- 1 test passed, 1 total
- Execution time: 1.74 s
