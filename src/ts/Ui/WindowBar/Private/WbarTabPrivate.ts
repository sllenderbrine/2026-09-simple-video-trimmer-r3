import { HtmlListener } from "../../../Utility";
import { ContextMenu } from "../../ContextMenu";
import { WbarCss } from "../Public/WbarCss";
import { WbarTab, WbarTabIconPreset } from "../Public/WbarTab";
import { WbarTabList } from "../Public/WbarTabList";
import { WbarTabListPrivate } from "./WbarTabListPrivate";

const privateMap = new WeakMap<WbarTab, WbarTabPrivate>();

export class WbarTabPrivate {
    public public: WbarTab;
    public parent: WbarTabList;
    public width = 0;
    public iconScale = 1;
    public hovering = false;
    public containerEl: HTMLDivElement;
    public clipEl: HTMLDivElement;
    public radiusInvertLeft: HTMLDivElement;
    public radiusInvertRight: HTMLDivElement;
    public titleEl: HTMLDivElement;
    public dividerEl: HTMLDivElement;
    public iconContainerEl?: HTMLDivElement;
    public closeButtonEl: HTMLDivElement;
    constructor(obj: WbarTab, parent: WbarTabList) {
        this.public = obj;
        this.parent = parent;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar-tab");
        this.containerEl.ondragstart = e => e.preventDefault();
        
        this.clipEl = document.createElement("div");
        this.clipEl.classList.add("windowbar-tabclip");
        this.containerEl.appendChild(this.clipEl);
        
        this.dividerEl = document.createElement("div");
        this.dividerEl.classList.add("windowbar-tabdivider");
        this.containerEl.appendChild(this.dividerEl);
        
        this.radiusInvertLeft = document.createElement("div");
        this.radiusInvertLeft.classList.add("windowbar-radiusinvertleft");
        this.containerEl.appendChild(this.radiusInvertLeft);
        
        this.radiusInvertRight = document.createElement("div");
        this.radiusInvertRight.classList.add("windowbar-radiusinvertright");
        this.containerEl.appendChild(this.radiusInvertRight);
        
        this.titleEl = document.createElement("div");
        this.titleEl.classList.add("windowbar-tabtitle");
        this.clipEl.appendChild(this.titleEl);
        
        this.closeButtonEl = document.createElement("div");
        this.closeButtonEl.classList.add("windowbar-tabclose");
        this.clipEl.appendChild(this.closeButtonEl);

        fetch("./src/icons/radius-invert-fill.svg").then(res => res.text()).then(text => {
            this.radiusInvertLeft.innerHTML = text;
            this.radiusInvertRight.innerHTML = text;
            this.radiusInvertLeft.querySelector("svg")?.setAttribute("preserveAspectRatio", "none");
            this.radiusInvertRight.querySelector("svg")?.setAttribute("preserveAspectRatio", "none");
        });

        fetch("./src/icons/cross.svg").then(res => res.text()).then(text => {
            this.closeButtonEl.innerHTML = text;
        });

        const parentPrivate = WbarTabListPrivate.get(parent)!;
        parentPrivate.containerEl.appendChild(this.containerEl);
        parentPrivate.tabs.push(obj);

        new HtmlListener(this.containerEl, "mousedown", (e) => {
            if(e.button === 0) {
                parentPrivate.selectedTabIndex = parentPrivate.tabs.indexOf(this.public) ?? 0;
                parentPrivate.updateLayout();
            } else if(e.button === 1) {

            } else if(e.button === 2) {
                const menu = ContextMenu.new(k => {
                    const rect = this.containerEl.getBoundingClientRect();
                    k.setPosition(e.clientX, e.clientY);
                    k.svgbutton("Pin Tab", "pin", 0.8, k2 => k2.setKeybind("Shift + MMB"));
                    k.svgbutton("Close Tab", "cross", 0.8, k2 => k2.setKeybind("MMB"));
                    k.svgbutton("Duplicate Tab", "duplicate", 0.7, k2 => k2.setKeybind("Ctrl + MMB"));
                });
                this.containerEl.setAttribute("data-contextmenu", "true");
                menu.removeEvent.once(() => {
                    this.containerEl.setAttribute("data-contextmenu", "false");
                }, null);
            }
        }, null);

        new HtmlListener(this.clipEl, "mouseenter", () => {
            this.hovering = true;
            parentPrivate.updateTabsHovering();
        }, null);

        new HtmlListener(this.clipEl, "mouseleave", () => {
            this.hovering = false;
            parentPrivate.updateTabsHovering();
        }, null);

        parentPrivate.updateLayout();
    }
        
    public static get(obj: WbarTab) {
        return privateMap.get(obj);
    }

    public setWidth(v: number, gapRight: number) {
        this.width = v - gapRight;
        this.containerEl.style.width = this.width + "px";
        this.containerEl.style.opacity = v < 0 ? "0" : "";
    }

    public setLeft(v: number) {
        this.containerEl.style.left = v + "px";
    }

    public updateLayout() {
        const parentPrivate = WbarTabListPrivate.get(this.parent)!;
        this.containerEl.setAttribute("data-tabselected", parentPrivate.tabs[parentPrivate.selectedTabIndex] === this.public ? "true" : "false");
        let left = 0;
        let right = 0;
        const iconMargin = (WbarCss.tabHeight - WbarCss.tabIconSize) / 2;
        if(this.iconContainerEl !== undefined) {
            left += iconMargin;
            if(this.width < iconMargin * 2 + WbarCss.tabIconSize) {
                this.iconContainerEl.style.left = (iconMargin + (this.width - (iconMargin * 2 + WbarCss.tabIconSize)) / 2) + "px";
            } else {
                this.iconContainerEl.style.left = left + "px";
            }
            left += WbarCss.tabIconSize;
            left += iconMargin;
            right += 6;
        }
        if(this.width > 50) {
            this.closeButtonEl.style.display = "block";
            this.closeButtonEl.style.right = right + "px";
        } else {
            this.closeButtonEl.style.display = "none";
        }
        this.titleEl.style.width = (this.width - left - right) + "px";
        this.titleEl.style.left = left + "px";
    }

    public setIcon(name: string | null) {
        if(this.iconContainerEl !== undefined) {
            this.iconContainerEl.remove();
            delete this.iconContainerEl;
        }
        if(name === null)
            return;
        this.iconContainerEl = document.createElement("div");
        this.iconContainerEl.classList.add("windowbar-tabicon");
        this.iconContainerEl.style.setProperty("--icon-scale", this.iconScale.toString());
        this.iconContainerEl.setAttribute("data-icon-name", name);
        this.clipEl.appendChild(this.iconContainerEl);
        const iconContainer = this.iconContainerEl;
        fetch("./src/icons/" + name + ".svg").then(res => res.text()).then(text => {
            iconContainer.innerHTML = text;
        });
    }

    public setIconScale(scale: number) {
        this.iconScale = scale;
        if(this.iconContainerEl !== undefined) {
            this.iconContainerEl.style.setProperty("--icon-scale", scale.toString());
        }
    }

    public setTitle(v: string) {
        this.titleEl.textContent = v;
    }

    public setIconPreset(preset: WbarTabIconPreset) {
        switch(preset) {
            case "folder":
                this.setIcon("folder-fill");
                this.setIconScale(1);
                break;
            case "settings":
                this.setIcon("settings");
                this.setIconScale(1);
                break;
            case "clip":
                this.setIcon("film");
                this.setIconScale(1);
                break;
        }
    }
}