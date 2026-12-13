import { getCurrentWindow } from "@tauri-apps/api/window";
import { EventOwner, HtmlListener, IntervalEvent, Observer, Signal, TimeoutEvent } from "../../../Utility";
import { ContextMenu, CtxmButton } from "../../ContextMenu";
import { WbarButton } from "../Public/Main/WbarButton";
import { WbarMainCss } from "../Public/Main/WbarMainCss";
import { WbarTabList } from "../Public/TabList/WbarTabList";
import { WbarTabListCss } from "../Public/TabList/WbarTabListCss";
import { WindowBar } from "../Public/WindowBar";
import { WbarButtonPrivate } from "./Main/WbarButtonPrivate";
import { WbarTabListPrivate } from "./TabList/WbarTabListPrivate";

const privateMap = new WeakMap<WindowBar, WindowBarPrivate>();

export class WindowBarPrivate {
    public public: WindowBar;
    public children: WbarButton[] = [];
    public pauseLayoutUpdates = false;
    public alwaysOnTop = false;
    public fullscreen = false;
    public pinned = true;
    public hidden = false;
    public tabList: WbarTabList;
    public visibleEvent = new Observer(true);
    public fullscreenEvent = new Observer(false);
    public hideTimeoutEvent: TimeoutEvent | null = null;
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
        getCurrentWindow().isFullscreen().then(v => { this.fullscreen = v; this.fullscreenEvent.value = v; });

        this.pauseLayoutUpdates = true;

        new HtmlListener(window, "resize", () => {
            this.updateLayout();
        }, this.eventOwner);

        let my = 0;
        new HtmlListener(window, "mousemove", e => {
            my = e.clientY;
        }, this.eventOwner);
        new IntervalEvent(() => {
            if(this.pinned) {
                if(this.hidden || this.hideTimeoutEvent !== null)
                    this.show();
                return;
            }
            const ctxm = this.getContextMenu();
            if(this.hidden) {
                if(ctxm !== null || my < 6) {
                    this.show();
                }
            } else if(this.hideTimeoutEvent !== null) {
                if(ctxm !== null || my < WbarMainCss.values.menuHeight) {
                    this.show();
                }
            } else {
                if(ctxm !== null)
                    return;
                if(my > WbarMainCss.values.menuHeight) {
                    this.hideTimeout();
                }
            }
        }, 1000 / 30, this.eventOwner);
        new HtmlListener(document.documentElement, "mouseleave", e => {
            if(this.pinned)
                return;
            const x = e.clientX / window.innerWidth - 0.5;
            const y = e.clientY / window.innerHeight - 0.5;
            if(-y > Math.abs(x)) {
                this.show();
            }
        }, this.eventOwner);
        new HtmlListener(window, "mousedown", e => {
            if(this.pinned)
                return;
            if(this.hidden)
                return;
            if(e.clientY < WbarMainCss.values.menuHeight)
                return;
            const ctxm = this.getContextMenu();
            if(ctxm !== null)
                if(ctxm.isInRectDescending(e.clientX, e.clientY))
                    return;
            this.hide();
        }, this.eventOwner);

        const exitBtn = this.exitbutton();
        const maximBtn = this.button(k => k.icon("maximize", 0.6, k2 => k2.setStrokeWidth(1.2)));
        const minimBtn = this.button(k => k.icon("dash", 0.7, k2 => k2.setStrokeWidth(1)));

        this.fullscreenEvent.handle(v => {
            if(v) {
                exitBtn.setVisible(false);
                maximBtn.setVisible(false);
                minimBtn.setVisible(false);
                this.containerEl.removeAttribute("data-tauri-drag-region");
            } else {
                exitBtn.setVisible(true);
                maximBtn.setVisible(true);
                minimBtn.setVisible(true);
                this.containerEl.setAttribute("data-tauri-drag-region", "");
            }
            this.updateLayout();
        }, this.eventOwner);

        let btn = this.smallbutton(k => {
            k.icon("dots", 0.9);
            k.clickEvent.connect(() => {
                if(ContextMenu.menu?.hasTag("windowbar-more")) {
                    ContextMenu.menu.remove();
                    return;
                }
                const priv = WbarButtonPrivate.get(btn)!;
                priv.containerEl.setAttribute("data-contextmenu", "true");
                const menu = ContextMenu.new(k2 => {
                    const rect = priv.containerEl.getBoundingClientRect();
                    k2.setPivotSpan(1, 0);
                    k2.setPivotOffset(0, 0);
                    k2.addTag("windowbar-more");
                    k2.setPosition(rect.left + rect.width, rect.top + rect.height + 4);
                    const fullscreenBtn = k2.svgbutton("Fullscreen", "fullscreen", 0.8, k3 => k3.setKeybind("F11"));
                    const alwaysOnTopBtn = k2.checkbox("Always on Top", false);
                    const pinBtn = k2.svgbutton("Unpin Panel", "unpin", 0.8);
                    const minimizeSystemTrayBtn = k2.svgbutton("Minimize to System Tray", "popup", 0.9);
                    k2.setChildId("fullscreen", fullscreenBtn);
                    k2.setChildId("always-on-top", alwaysOnTopBtn);
                    k2.setChildId("pin-panel", pinBtn);
                    k2.setChildId("minimize-system-tray", minimizeSystemTrayBtn);
                    k2.addTag("windowbar", "windowbar-more");
                    fullscreenBtn.clickEvent.connect(() => {
                        this.fullscreen = !this.fullscreen;
                        getCurrentWindow().setFullscreen(this.fullscreen);
                        this.fullscreenEvent.value = this.fullscreen;
                        this.updateCtxmMore();
                        k2.remove();
                    }, k2.eventOwner);
                    pinBtn.clickEvent.connect(() => {
                        this.pinned = !this.pinned;
                        this.updateCtxmMore();
                    }, k2.eventOwner);
                });
                new HtmlListener(window, "resize", () => {
                    const rect = priv.containerEl.getBoundingClientRect();
                    menu.setPosition(rect.left + rect.width, rect.top + rect.height + 4);
                }, menu.eventOwner);
                menu.removeEvent.once(() => {
                    priv.containerEl.setAttribute("data-contextmenu", "false");
                }, null);
                this.updateCtxmMore();
            }, null);
        });

        this.pauseLayoutUpdates = false;
        
        this.updateLayout();
    }
    
    public static get(obj: WindowBar) {
        return privateMap.get(obj);
    }

    public getCtxmMore() {
        const menu = this.getContextMenu();
        if(menu === null)
            return null;
        if(!menu.hasTag("windowbar-more"))
            return null;
        return menu;
    }

    public updateCtxmMore() {
        const ctxm = this.getCtxmMore();
        if(ctxm === null)
            return;
        const fullscreenBtn = ctxm.getChildFromId("fullscreen") as (CtxmButton | null);
        if(fullscreenBtn !== null) {
            fullscreenBtn.setTitle(this.fullscreen ? "Exit Fullscreen" : "Fullscreen");
            fullscreenBtn.setSvgIcon(this.fullscreen ? "exit-fullscreen" : "fullscreen", 0.8);
        }
        const pinBtn = ctxm.getChildFromId("pin-panel") as (CtxmButton | null);
        if(pinBtn !== null) {
            pinBtn.setTitle(this.pinned ? "Unpin Panel" : "Pin Panel");
            pinBtn.setSvgIcon(this.pinned ? "unpin" : "pin", 0.8);
        }
    }

    public getContextMenu() {
        let menu = ContextMenu.menu;
        if(menu === null)
            return null;
        if(menu.removed)
            return null;
        if(menu.hasTag("windowbar"))
            return menu;
        return null;
    }

    public hideTimeout() {
        if(this.hideTimeoutEvent !== null && this.hideTimeoutEvent.isConnected())
            return;
        this.hideTimeoutEvent = new TimeoutEvent(() => {
            this.hidden = true;
            this.containerEl.setAttribute("data-hidden", this.hidden.toString());
        }, WbarMainCss.values.hideTimeout * 1000, this.eventOwner);
    }

    public hide() {
        this.hideTimeoutEvent?.disconnect();
        this.hideTimeoutEvent = null;
        this.hidden = true;
        this.containerEl.setAttribute("data-hidden", this.hidden.toString());
    }

    public show() {
        this.hideTimeoutEvent?.disconnect();
        this.hideTimeoutEvent = null;
        this.hidden = false;
        this.containerEl.setAttribute("data-hidden", this.hidden.toString());
    }

    public updateLayout() {
        if(this.pauseLayoutUpdates)
            return;
        let left = 0;
        let right = 0;
        for(const child of this.children) {
            const priv = WbarButtonPrivate.get(child)!;
            if(!priv.visible)
                continue;
            priv.setRight(right);
            right += priv.width;
        }
        right += WbarTabListCss.values.tabsPanelMargin + WbarTabListCss.values.tabsPanelGapRight;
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
        priv.setWidth(WbarMainCss.values.buttonWidth + WbarMainCss.values.exitButtonPaddingRight);
        priv.containerEl.classList.add("windowbar-exitbutton");
        btn.icon("cross", 0.75, k => k.setStrokeWidth(1));
        callback?.(btn);
        return btn;
    }

    public smallbutton(callback?: (k: WbarButton) => void) {
        const btn = this.button();
        const priv = WbarButtonPrivate.get(btn)!;
        priv.containerEl.classList.add("windowbar-smallbutton");
        priv.width = WbarMainCss.values.smallButtonWidth;
        callback?.(btn);
        return btn;
    }
}