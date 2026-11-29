import { ContextMenu } from "./ts/Ui/ContextMenu";
import { EventOwner, HtmlListener, Vec2 } from "./ts/Utility";
import { AnimationFrameEvent } from "./ts/Utility/Modules/Events/Public/AnimationFrameEvent";

document.documentElement.oncontextmenu = e => e.preventDefault();
document.body.oncontextmenu = e => e.preventDefault();

document.documentElement.dataset.theme = "dark-flat";

// TODO: when there isnt enough room to flip across the pivot, flip at the halfway point rather than when there is fully enough room to flip.

let menu = ContextMenu.new(k => {
    k.setPivot(0, 0);
    k.setPivotOffset(0, 0);
    k.setPosition(100, 100);
    k.setHeader("Context Menu");
    k.tdivider("Svg Icon Buttons");
    k.svgbutton("Icon Button With Keybind", "save-as", 1.1, "Ctrl + S");
    k.svgbutton("Back", "undo", 0.9, "Ctrl + Z");
    k.svgbutton("Cancel", "cross", 0.85);
    k.divider();
    k.svgbutton("A button with too much text and even more text", "open-folder", 0.8, "Ctrl + R");
    k.tdivider("Radio Button Group");
    k.tdivider("Checkbox");
    k.tdivider("Submenu");
});

new HtmlListener(window, "mousedown", e => {
    const m = Vec2.new(e);
    const own = new EventOwner();
    new AnimationFrameEvent(() => menu.setPosition(m.x, m.y), own);
    new HtmlListener(window, "mousemove", e => m.fromObject(e), own);
    new HtmlListener(window, "mouseup", () => own.cancelEventConnections(), own);
    menu.setPosition(m.x, m.y);
});

// let menu = new ContextMenu();
// let btn0 = new CtxmButton(menu);
// btn0.setTitle("Move Up Directory");
// btn0.setKeybind("Ctrl + Up Arrow");
// new CtxmDivider(menu);
// let btn1 = new CtxmButton(menu);
// btn1.setTitle("Test 1234");
// let btn2 = new CtxmButton(menu);
// btn2.setTitle("Test");
// new CtxmDivider(menu);
// new CtxmDivider(menu);
// new CtxmDivider(menu);
// new CtxmDivider(menu);
// new CtxmDivider(menu);
// new CtxmDivider(menu);
// let btn3 = new CtxmButton(menu);
// btn3.setTitle("Test");

/*
new DropdownMenu(k0 => {
    k0.setPosition(40, 40);
    k0.addButton(k1 => { k1.addPrefixIcon2("back.svg", 0.9); k1.addTitle2("Move Up Directory"); k1.addKeybind2("Ctrl + Up Arrow"); k1.disable(); });
    k0.addButton(k1 => { k1.addPrefixIcon2("undo.svg", 0.9); k1.addTitle2("Back"); k1.addKeybind2("Ctrl + Left Arrow"); k1.disable(); });
    k0.addButton(k1 => { k1.addPrefixIcon2("redo.svg", 0.9); k1.addTitle2("Forward"); k1.addKeybind2("Ctrl + Right Arrow"); k1.disable(); });
    k0.addDivider();
    k0.addButton(k1 => { k1.addPrefixIcon2("refresh.svg", 0.8); k1.addTitle2("Refresh"); k1.addKeybind2("Ctrl + R"); });
    k0.addButton(k1 => { k1.addPrefixIcon2("hard-refresh.svg", 0.8); k1.addTitle2("Hard Refresh"); k1.addKeybind2("Ctrl + Shift + R"); });
    k0.addDivider();
    k0.addButton(k1 => { k1.addPrefixIcon2("save.svg", 1.05); k1.addTitle2("Import/Export Data"); });
    k0.addButton(k1 => { k1.addPrefixIcon2("settings.svg", 0.8); k1.addTitle2("Settings"); k1.addKeybind2("Ctrl + P"); });
    k0.addDivider();
    k0.addButton(k1 => { k1.addPrefixIcon2("cross.svg", 0.8); k1.addTitle2("Exit"); });
});

new DropdownMenu(k0 => {
    k0.setPosition(400, 80);
    k0.setWidth(150);
    k0.addButton(k1 => { k1.addPrefixIcon2("sort-down.svg", 0.8); k1.addTitle2("Sort By"); k1.addChildMenu(k2 => {
        k2.setPosition2(k1);
        k2.setWidth(150);
        k2.addButton(k3 => { k3.addRadioToggle().enable(); k3.addTitle2("Name") });
        k2.addButton(k3 => { k3.addRadioToggle(); k3.addTitle2("Date") });
        k2.addButton(k3 => { k3.addRadioToggle(); k3.addTitle2("Size") });
        k2.addDivider();
        k2.addButton(k3 => { k3.addRadioToggle().enable(); k3.addTitle2("Ascending") });
        k2.addButton(k3 => { k3.addRadioToggle(); k3.addTitle2("Descending") });
    }); });
    k0.addButton(k1 => { k1.addPrefixIcon2("filter.svg", 0.8); k1.addTitle2("View"); k1.addChildMenu(k2 => {
        k2.setPosition2(k1);
        k2.setWidth(150);
        k2.addButton(k3 => { k3.addRadioToggle().enable(); k3.addTitle2("Tiles") });
        k2.addButton(k3 => { k3.addRadioToggle(); k3.addTitle2("List") });
        k2.addButton(k3 => { k3.addRadioToggle(); k3.addTitle2("Compact") });
    }); });
    let testMenu = (k1: DropdownMenuButton, k2: DropdownMenu) => {
        k2.setPosition2(k1);
        k2.setWidth(150);
        k2.addButton(k3 => { k3.addTitle2("Test"); k3.addChildMenu(k4 => { testMenu(k3, k4); }) });
        k2.addButton(k3 => { k3.addTitle2("Test"); k3.addChildMenu(k4 => { testMenu(k3, k4); }) });
        k2.addButton(k3 => { k3.addTitle2("Test"); k3.addChildMenu(k4 => { testMenu(k3, k4); }) });
        k2.addButton(k3 => { k3.addTitle2("Test"); k3.addChildMenu(k4 => { testMenu(k3, k4); }) });
        k2.addButton(k3 => { k3.addTitle2("Test"); k3.addChildMenu(k4 => { testMenu(k3, k4); }) });
    }
    k0.addButton(k1 => { k1.addTitle2("Test"); k1.addChildMenu(k2 => testMenu(k1, k2)); });
});
*/