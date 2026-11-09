/**
 * The homepage owns the selected theme. This button is used on the interview
 * pages so candidates can change it without losing their current answers.
 */
export default function ThemeToggle({ theme = "light", onToggleTheme }) {
    const dark = theme === "dark";
    return (
        <button
            type="button"
            className="section-theme-toggle"
            onClick={onToggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
            <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
            <span>{dark ? "Light mode" : "Dark mode"}</span>
        </button>
    );
}
