import { HtmlListener, Signal } from "../../../Utility";
import { WbarButton } from "../Public/WbarButton";
import { WbarCss, WindowBar } from "../Public/WindowBar";
import { WindowBarPrivate } from "./WindowBarPrivate";

const privateMap = new WeakMap<WbarButton, WbarButtonPrivate>();

export class WbarButtonPrivate {
    public public: WbarButton;
    public parent: WindowBar;
    public clickEvent = new Signal<[e: MouseEvent]>();
    public containerEl: HTMLDivElement;
    public width = WbarCss.buttonWidth;
    constructor(obj: WbarButton, parent: WindowBar) {
        this.public = obj;
        this.parent = parent;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar-button");
        
        const parentPrivate = WindowBarPrivate.get(parent)!;
        parentPrivate.children.push(obj);
        parentPrivate.containerEl.appendChild(this.containerEl);
        parentPrivate.updateLayout();

        new HtmlListener(this.containerEl, "mousedown", e => {
            this.clickEvent.fire(e);
        }, null);
    }
    
    public static get(obj: WbarButton) {
        return privateMap.get(obj);
    }

    public setRight(v: number) {
        this.containerEl.style.right = v + "px";
    }
}