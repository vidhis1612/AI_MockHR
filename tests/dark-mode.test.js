import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (relativePath) =>
    readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");

test("all interview screens receive the shared theme and toggle handler", () => {
    const app = read("src/App.jsx");
    for (const component of ["InterviewSetup", "InterviewRoom", "InterviewResults", "InterviewHistory"]) {
        const instance = app.split("\n").find((line) => line.includes(`<${component} `));
        assert.ok(instance, `Expected ${component} to be rendered by App`);
        assert.match(instance, /theme=\{theme\}/, `${component} theme is passed`);
        assert.match(instance, /onToggleTheme=\{handleToggleTheme\}/, `${component} toggle is passed`);
    }
});

test("interview dark-mode styles cover every interactive page and answer state", () => {
    const styles = read("src/interview-dark-theme.css");
    for (const selector of [
        ".setup-page", ".resume-dropzone", ".interview-page", ".mcq-option",
        ".mcq-option.selected", ".answer-section textarea", ".results-page",
        ".score-circle", ".results-analysis-error", ".history-page",
        ".history-answer-card", ".auth-page",
    ]) {
        assert.ok(styles.includes(selector), `Missing dark theme selector: ${selector}`);
    }
    assert.match(styles, /:root\[data-theme="dark"\]/);
    assert.match(read("src/main.jsx"), /import "\.\/interview-dark-theme\.css";/);
});

test("theme preference is restored before the app's first render", () => {
    const main = read("src/main.jsx");
    const position = main.indexOf('localStorage.getItem("aiMockHR_theme")');
    const mountPosition = main.indexOf("createRoot(");
    assert.ok(position >= 0 && position < mountPosition);
});
