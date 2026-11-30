import { ContextMenu } from "./ts/Ui/ContextMenu";
import { HtmlListener } from "./ts/Utility";

document.documentElement.oncontextmenu = e => e.preventDefault();
document.body.oncontextmenu = e => e.preventDefault();

document.documentElement.dataset.theme = "dark";

// TODO: when there isnt enough room to flip across the pivot, flip at the halfway point rather than when there is fully enough room to flip.

new HtmlListener(document.documentElement, "contextmenu", e => {
    e.preventDefault();
    ContextMenu.new(k => {
        k.setPivot(0, 0);
        k.setPivotOffset(0, 0);
        k.setPosition(e.clientX, e.clientY);
        k.setHeader("Context Menu");
        k.tdivider("Svg Icon Buttons");
        k.svgbutton("Icon Button With Keybind", "save-as", 1.1, "Ctrl + S");
        k.svgbutton("Back", "undo", 0.9, "Ctrl + Z");
        k.svgbutton("Cancel", "cross", 0.85);
        k.divider();
        k.svgbutton("A button with too much text and even more text", "open-folder", 0.8, "Ctrl + R");
        k.tdivider("Radio Button Group");
        const g0 = k.radiogroup();
        k.radiobutton("Value A", g0, true);
        k.radiobutton("Value B", g0, false);
        k.radiobutton("Value C", g0, false);
        k.tdivider("Checkbox");
        k.checkbox("Value A", true);
        k.checkbox("Value B", false);
        k.checkbox("Value C", false);
        k.tdivider("Submenu");
    });
}, null);