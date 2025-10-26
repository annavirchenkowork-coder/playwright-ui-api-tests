# 🎭 Playwright UI + API Test Automation Suite
<p align="center">
  <a href="https://playwright.dev" target="_blank">
    <img src="https://img.shields.io/badge/Tested%20with-Playwright-%23593d88?style=for-the-badge&logo=playwright" alt="Playwright">
  </a>
  <img src="https://img.shields.io/badge/Language-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000">
  <img src="https://img.shields.io/badge/Runtime-Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white">
  <img src="https://img.shields.io/badge/Tests-UI%20%2B%20API-00bfff?style=for-the-badge">
<img src="https://img.shields.io/badge/GitHub%20Actions-ready-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" />
</p>
This project demonstrates a **professional end-to-end test automation framework** built with **Playwright**.  
It covers real UI user scenarios, core browser interactions, REST API validation, and combined workflows such as file upload/download and multi-window handling.

The tests are written with a **clean locator strategy**, **reliable waits**, and **structure aligned with real-world team practices**.

---

### 🚀 Key Features

| Area | Coverage |
|------|---------|
| **UI Tests** | Page navigation, state assertions, locators, frames, drag-and-drop, mouse interactions, dropdowns, web tables |
| **Browser Context** | Multiple tabs/windows, iframes, session handling |
| **File Handling** | Upload & download workflows with filesystem verification |
| **API Tests** | GET / POST / PUT / DELETE requests with schema & status validation |
| **E2E Scenarios** | Combined UI + state checks using localStorage persistence (TodoMVC) |
| **Test Organization** | Tags (`@smoke`, `@regression`, `@api`, `@e2e`) for selective execution |

---

### 🧩 Tech Stack

- **Playwright** (JavaScript)
- Node.js + npm
- Page & fixture patterns aligned with real automation frameworks
- Designed for CI environments (GitHub Actions-ready)

---

### 📂 Project Structure
```
tests/
├── core/            # Fundamental UI interaction tests
├── advanced/        # Contexts, frames, alerts, tables, locators
├── e2e/             # End-to-end workflows (TodoMVC, downloads, popups)
└── api/             # REST request tests (CRUD + validation)
```
---

### ▶️ Running Tests

Install dependencies:

```bash
npm install
```
#### Run the entire suite:
```bash 
npx playwright test
```

#### Run by tag (examples):
```bash 
npx playwright test --grep @smoke
npx playwright test --grep @regression
npx playwright test --grep @api
npx playwright test --grep @e2e
```

#### Run UI tests with browser visible:
```bash
npx playwright test --headed
```

#### Generate and open the HTML report:
```bash 
npx playwright show-report
```

---
### 💡 Design Principles
- **Stable Selectors:** Prefer getByRole, getByTestId, and semantic locators.
- **No Arbitrary Waits:** Uses Playwright’s built-in auto-wait for reliability.
- **Readable Structure:** Clear separation of concerns → UI, API, E2E domains.
- **Reusable Logic:** Shared helpers and consistent test patterns.

---
### 🌱 Future Enhancements
- Page Object Model extraction for large-scale UI suites
- GitHub Actions CI workflow
- Test data builders for API payloads
---

### ⭐ If you found this useful:
Feel free to fork, explore, or reach out — always open to collaborate! <br>
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-blue)](https://www.linkedin.com/in/anna-virchenko-work)
[![GitHub](https://img.shields.io/badge/GitHub-Profile-black)](https://github.com/annavirchenkowork-coder)