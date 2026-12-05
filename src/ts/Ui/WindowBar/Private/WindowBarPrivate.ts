import { EventOwner, HtmlListener } from "../../../Utility";
import { WbarButton } from "../Public/WbarButton";
import { WbarIcon } from "../Public/WbarIcon";
import { WbarCss, WindowBar } from "../Public/WindowBar";
import { WbarButtonPrivate } from "./WbarButtonPrivate";
import { WbarIconPrivate } from "./WbarIconPrivate";

const privateMap = new WeakMap<WindowBar, WindowBarPrivate>();

export class WindowBarPrivate {
    public public: WindowBar;
    public children: WbarButton[] = [];
    public eventOwner = new EventOwner();
    public containerEl: HTMLDivElement;
    constructor(obj: WindowBar) {
        this.public = obj;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar");
        this.containerEl.setAttribute("data-tauri-drag-region", "");
        document.body.appendChild(this.containerEl);
        
        new HtmlListener(window, "resize", () => {
            this.updateLayout();
        }, this.eventOwner);

        this.exitbutton();
        this.button("maximize", 0.6);
        this.button("dash", 0.55);
        this.smallbutton("dots", 0.9);
        
        this.updateLayout();
    }
    
    public static get(obj: WindowBar) {
        return privateMap.get(obj);
    }

    public updateLayout() {
        let left = 0;
        let right = 0;
        for(const child of this.children) {
            const priv = WbarButtonPrivate.get(child)!;
            priv.setRight(right);
            right += priv.width;
        }
        right += WbarCss.tabsPanelMargin;
        left += WbarCss.tabsPanelMargin;
    }

    public button(iconName: string, iconScale: number) {
        const btn = new WbarButton(this.public);
        const icon = new WbarIcon(iconName, iconScale);
        const priv = WbarButtonPrivate.get(btn)!;
        const iconPriv = WbarIconPrivate.get(icon)!;
        priv.containerEl.appendChild(iconPriv.containerEl);
        return btn;
    }

    public exitbutton() {
        const btn = new WbarButton(this.public);
        const icon = new WbarIcon("cross", 0.7);
        const priv = WbarButtonPrivate.get(btn)!;
        priv.containerEl.classList.add("windowbar-exitbutton");
        const iconPriv = WbarIconPrivate.get(icon)!;
        priv.containerEl.appendChild(iconPriv.containerEl);
        return btn;
    }

    public smallbutton(iconName: string, iconScale: number) {
        const btn = new WbarButton(this.public);
        const icon = new WbarIcon(iconName, iconScale);
        const priv = WbarButtonPrivate.get(btn)!;
        const iconPriv = WbarIconPrivate.get(icon)!;
        priv.containerEl.classList.add("windowbar-smallbutton");
        priv.containerEl.appendChild(iconPriv.containerEl);
        priv.width = WbarCss.smallButtonWidth;
        return btn;
    }
}