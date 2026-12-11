import { EventOwner, HtmlListener } from "../../../Utility";
import { ContextMenu } from "../../ContextMenu";
import { WbarButton } from "../Public/WbarButton";
import { WbarTabList } from "../Public/WbarTabList";
import { WbarCss, WindowBar } from "../Public/WindowBar";
import { WbarButtonPrivate } from "./WbarButtonPrivate";
import { WbarTabListPrivate } from "./WbarTabListPrivate";

const privateMap = new WeakMap<WindowBar, WindowBarPrivate>();

export class WindowBarPrivate {
    public public: WindowBar;
    public children: WbarButton[] = [];
    public pauseLayoutUpdates = false;
    public alwaysOnTop = false;
    public fullscreen = false;
    public pinned = true;
    public tabList: WbarTabList;
    public eventOwner = new EventOwner();
    public containerEl: HTMLDivElement;
    public toolMenuEl: HTMLDivElement;
    constructor(obj: WindowBar) {
        this.public = obj;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar");
        this.containerEl.setAttribute("data-tauri-drag-region", "");
        this.containerEl.ondragstart = e => e.preventDefault();
        document.body.appendChild(this.containerEl);

        this.toolMenuEl = document.createElement("div");
        this.toolMenuEl.classList.add("windowbar-toolmenu");
        this.toolMenuEl.ondragstart = e => e.preventDefault();
        this.containerEl.appendChild(this.toolMenuEl);
        
        this.tabList = new WbarTabList(obj);

        this.pauseLayoutUpdates = true;

        new HtmlListener(window, "resize", () => {
            this.updateLayout();
        }, this.eventOwner);

        this.exitbutton();
        this.button(k => k.icon("maximize", 0.6, k2 => k2.setStrokeWidth(1.2)));
        this.button(k => k.icon("dash", 0.7, k2 => k2.setStrokeWidth(1)));

        let btn = this.smallbutton(k => {
            k.icon("dots", 0.9);
            k.clickEvent.connect(() => {
                if(ContextMenu.menu?.hasTag("windowbar-more")) {
                    ContextMenu.menu.remove();
                    return;
                }
                const priv = WbarButtonPrivate.get(btn)!;
                priv.containerEl.classList.add("windowbar-smallbutton-open");
                const menu = ContextMenu.new(k2 => {
                    const rect = priv.containerEl.getBoundingClientRect();
                    k2.setPivotSpan(1, 0);
                    k2.setPivotOffset(0, 0);
                    k2.addTag("windowbar-more");
                    k2.setPosition(rect.left + rect.width, rect.top + rect.height + 4);
                    k2.svgbutton("Fullscreen", "fullscreen", 0.8, k3 => k3.setKeybind("F11"));
                    k2.svgbutton("Unpin Panel", "unpin", 0.8);
                    k2.svgbutton("Minimize to System Tray", "popup", 0.9);
                    k2.divider();
                    k2.checkbox("Always on Top?", false);
                });
                menu.removeEvent.once(() => {
                    priv.containerEl.classList.remove("windowbar-smallbutton-open");
                }, null);
            }, null);
        });

        this.pauseLayoutUpdates = false;
        
        this.updateLayout();
    }
    
    public static get(obj: WindowBar) {
        return privateMap.get(obj);
    }

    public updateLayout() {
        if(this.pauseLayoutUpdates)
            return;
        let left = 0;
        let right = 0;
        for(const child of this.children) {
            const priv = WbarButtonPrivate.get(child)!;
            priv.setRight(right);
            right += priv.width;
        }
        right += WbarCss.tabsPanelMargin + WbarCss.tabsPanelGapRight;
        left += WbarCss.tabsPanelMargin;
        const tabListPriv = WbarTabListPrivate.get(this.tabList)!;
        tabListPriv.setWidth(window.innerWidth - left - right);
        tabListPriv.setLeft(left);
        tabListPriv.updateLayout();
    }

    public button(callback?: (k: WbarButton) => void) {
        const btn = new WbarButton(this.public);
        callback?.(btn);
        return btn;
    }

    public exitbutton(callback?: (k: WbarButton) => void) {
        const btn = this.button();
        const priv = WbarButtonPrivate.get(btn)!;
        priv.setWidth(WbarCss.buttonWidth + WbarCss.exitButtonPaddingRight);
        priv.containerEl.classList.add("windowbar-exitbutton");
        btn.icon("cross", 0.75, k => k.setStrokeWidth(1));
        callback?.(btn);
        return btn;
    }

    public smallbutton(callback?: (k: WbarButton) => void) {
        const btn = this.button();
        const priv = WbarButtonPrivate.get(btn)!;
        priv.containerEl.classList.add("windowbar-smallbutton");
        priv.width = WbarCss.smallButtonWidth;
        callback?.(btn);
        return btn;
    }
}