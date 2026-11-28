// Commit messages: `type(scope): subject`, scope optional. Checked by the commit-msg hook.
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"],
    ],
    "header-max-length": [2, "always", 100],
    // Subjects may be in a language without letter case, e.g. Thai.
    "subject-case": [0],
  },
}
