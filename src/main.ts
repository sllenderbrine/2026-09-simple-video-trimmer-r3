import { AppTheme } from "./ts/Ui/AppTheme";
import { ContextMenu } from "./ts/Ui/ContextMenu";
import { WindowBar } from "./ts/Ui/WindowBar";
import { HtmlListener } from "./ts/Utility";

document.documentElement.oncontextmenu = e => e.preventDefault();
document.body.oncontextmenu = e => e.preventDefault();

AppTheme.setTheme("dark");

new WindowBar();

new HtmlListener(document.documentElement, "contextmenu", e => {
    e.preventDefault();
    ContextMenu.new(k => {
        k.setPivotSpan(0, 0);
        k.setPivotOffset(0, 0);
        k.setPosition(e.clientX, e.clientY);
        k.setHeader("Context Menu");
        k.tdivider("Buttons", true);
        k.svgbutton("Switch Theme", "save-as", 1.1, k2 => {
            k2.setKeybind("Ctrl + S");
            k2.clickEvent.connect(() => {
                AppTheme.setTheme(AppTheme.getTheme() === "dark" ? "light" : "dark", 0.5);
            }, null);
        });
        k.svgbutton("Back", "undo", 0.9, k2 => k2.setKeybind("Ctrl + Z"));
        k.svgbutton("Cancel", "cross", 0.85);
        k.tdivider(null, true);
        k.svgbutton("A button with too much text and even more text", "open-folder", 0.8, k2 => k2.setKeybind("Ctrl + R"));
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
            k2.textbutton("More...", k3 => k3.setChildCreator(more2));
        }
        k.textbutton("More...", k2 => {
            k2.setPrefixMargin(true);
            k2.setChildCreator(k3 => {
                const g1 = k3.radiogroup();
                k3.radiobutton("Value A", g1, true);
                k3.radiobutton("Value B", g1, true);
                k3.radiobutton("Value C", g1, false);
                k3.radiobutton("Value D", g1, false);
                k3.textbutton("More...", k4 => k4.setChildCreator(more2));
            });
        });
    });
}, null);