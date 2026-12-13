import { HtmlListener, Signal } from "../../../../Utility";
import { WbarButton } from "../../Public/Main/WbarButton";
import { WbarButtonIcon } from "../../Public/Main/WbarButtonIcon";
import { WbarMainCss } from "../../Public/Main/WbarMainCss";
import { WindowBar } from "../../Public/WindowBar";
import { WbarButtonIconPrivate } from "./WbarButtonIconPrivate";
import { WindowBarPrivate } from "../WindowBarPrivate";

const privateMap = new WeakMap<WbarButton, WbarButtonPrivate>();

export class WbarButtonPrivate {
    public public: WbarButton;
    public parent: WindowBar;
    public iconIndex = 0;
    public visible = true;
    public width = WbarMainCss.values.buttonWidth;
    public icons: WbarButtonIcon[] = [];
    public clickEvent = new Signal<[e: MouseEvent]>();
    public containerEl: HTMLDivElement;
    constructor(obj: WbarButton, parent: WindowBar) {
        this.public = obj;
        this.parent = parent;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar-button");
        this.containerEl.ondragstart = e => e.preventDefault();
        
        const parentPrivate = WindowBarPrivate.get(parent)!;
        parentPrivate.children.push(obj);
        parentPrivate.containerEl.appendChild(this.containerEl);
        parentPrivate.updateLayout();

        new HtmlListener(this.containerEl, "mousedown", e => {
            if(e.button !== 0)
                return;
            this.clickEvent.fire(e);
        }, null);
    }
    
    public static get(obj: WbarButton) {
        return privateMap.get(obj);
    }

    public setWidth(v: number) {
        this.width = v;
        this.containerEl.style.width = v + "px";
    }

    public setRight(v: number) {
        this.containerEl.style.right = v + "px";
    }

    public setVisible(v: boolean) {
        this.containerEl.style.display = v ? "block" : "none";
        this.visible = v;
    }

    public icon(name: string, scale: number, callback?: (k: WbarButtonIcon) => void) {
        const icon = new WbarButtonIcon(this.public);
        icon.setSource("./src/icons/" + name + ".svg");
        icon.setScale(scale);
        callback?.(icon);
        return icon;
    }

    public setActiveIcon(index: number) {
        this.iconIndex = index;
        this.icons.forEach((v, i) => {
            WbarButtonIconPrivate.get(v)!.containerEl.style.display = index === i ? "block" : "none";
        });
    }
}