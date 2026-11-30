import { ContextMenu } from "./ts/Ui/ContextMenu";
import { CssUtility, HtmlListener } from "./ts/Utility";

document.documentElement.oncontextmenu = e => e.preventDefault();
document.body.oncontextmenu = e => e.preventDefault();

function setTheme(theme: string, t: number = 0) {
    let transitionStyle = CssUtility.adoptStyle(`
        * {
            transition: background-color ${t}s ease,
                background-color ${t}s ease,
                color ${t}s ease,
                outline-color ${t}s ease,
                border-color ${t}s ease,
                box-shadow ${t}s ease,
                filter ${t}s ease,
                backdrop-filter ${t}s ease
                !important;
        }
    `);
    document.documentElement.dataset.theme = theme;
    requestAnimationFrame(() => { transitionStyle.remove() });
}

function getTheme() {
    return document.documentElement.dataset.theme;
}

setTheme("dark");

// TODO: when there isnt enough room to flip across the pivot, flip at the halfway point rather than when there is fully enough room to flip.

new HtmlListener(document.documentElement, "contextmenu", e => {
    e.preventDefault();
    ContextMenu.new(k => {
        k.setPivot(0, 0);
        k.setPivotOffset(0, 0);
        k.setPosition(e.clientX, e.clientY);
        k.setHeader("Context Menu");
        k.tdivider("Buttons", true);
        k.svgbutton("Switch Theme", "save-as", 1.1, "Ctrl + S", null, () => {
            setTheme(getTheme() === "dark" ? "light" : "dark", 0.5);
        });
        k.svgbutton("Back", "undo", 0.9, "Ctrl + Z");
        k.svgbutton("Cancel", "cross", 0.85);
        k.tdivider(null, true);
        k.svgbutton("A button with too much text and even more text", "open-folder", 0.8, "Ctrl + R");
        k.tdivider("Radio Button Group", true);
        const g0 = k.radiogroup();
        k.radiobutton("Value A", g0, true);
        k.radiobutton("Value B", g0, false);
        k.radiobutton("Value C", g0, false);
        k.tdivider("Checkbox", true);
        k.checkbox("Value A", true);
        k.checkbox("Value B", true);
        k.checkbox("Value C", false);
        k.tdivider("Submenu", true);
        const more2 = (k2: ContextMenu) => {
            k2.textbutton("Hello, World!");
            k2.textbutton("More...", false, more2);
        }
        k.textbutton("More...", true, k2 => {
            const g1 = k2.radiogroup();
            k2.radiobutton("Value A", g1, true);
            k2.radiobutton("Value B", g1, true);
            k2.radiobutton("Value C", g1, false);
            k2.radiobutton("Value D", g1, false);
            k2.textbutton("More...", false, more2);
        });
    });
}, null);