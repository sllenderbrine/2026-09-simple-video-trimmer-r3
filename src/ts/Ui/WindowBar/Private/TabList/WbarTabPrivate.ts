import { AnimationFrameEvent, EventOwner, HtmlListener, IntervalEvent, MathUtility } from "../../../../Utility";
import { ContextMenu } from "../../../ContextMenu";
import { WbarTab, WbarTabIconPreset } from "../../Public/TabList/WbarTab";
import { WbarTabList } from "../../Public/TabList/WbarTabList";
import { WbarTabListCss } from "../../Public/TabList/WbarTabListCss";
import { WindowBarPrivate } from "../WindowBarPrivate";
import { WbarTabListPrivate } from "./WbarTabListPrivate";

const privateMap = new WeakMap<WbarTab, WbarTabPrivate>();

export class WbarTabPrivate {
    public public: WbarTab;
    public parent: WbarTabList;
    public width = 0;
    public left = 0;
    public animLeft0: number | null = null;
    public animLeft1: number | null = null;
    public animLeft0T: number | null = null;
    public iconScale = 1;
    public tabSpace = 0;
    public hovering = false;
    public hasContextMenu = false;
    public rearranging = 0;
    public eventOwner = new EventOwner();
    public containerEl: HTMLDivElement;
    public clipEl: HTMLDivElement;
    public contentEl: HTMLDivElement;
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
        
        this.contentEl = document.createElement("div");
        this.contentEl.classList.add("windowbar-tabcontent");
        this.clipEl.appendChild(this.contentEl);
        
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
        this.contentEl.appendChild(this.titleEl);
        
        this.closeButtonEl = document.createElement("div");
        this.closeButtonEl.classList.add("windowbar-tabclose");
        this.contentEl.appendChild(this.closeButtonEl);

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
                let mx0 = e.clientX;
                let mx1 = e.clientX;
                let left0 = this.left;
                let rr = false;
                let currentIndex = this.getIndex();
                let evs = new EventOwner();
                new HtmlListener(window, "mousemove", e => {
                    if(Math.abs(e.clientX - mx0) > Math.min(WbarTabListCss.values.tabDragStartThreshold, this.tabSpace / 2))
                        if(!rr) { rr = true; this.rearranging++; parentPrivate.rearranging++; parentPrivate.updateRearrangingHtmlData(); }
                    if(rr)
                        mx1 = e.clientX;
                }, evs, this.eventOwner);
                new AnimationFrameEvent(() => {
                    let dx = mx1 - mx0;
                    this.left = left0 + dx;
                    this.containerEl.style.left = this.left + "px";
                }, evs, this.eventOwner);
                new IntervalEvent(() => {
                    let newIndex = MathUtility.clamp(Math.round((this.left - WbarTabListCss.values.tabsPanelMargin) / this.tabSpace), 0, parentPrivate.tabs.length - 1);
                    if(newIndex === currentIndex)
                        return;
                    currentIndex = newIndex;
                    this.setIndex(newIndex);
                }, 1000 / 60, evs, this.eventOwner);
                new HtmlListener(window, "mouseup", e => {
                    evs.cancelEventConnections();
                    if(rr) { this.rearranging--; }
                    parentPrivate.updateLayout();
                    if(rr) { rr = false; parentPrivate.rearranging--; parentPrivate.updateRearrangingHtmlData(); }
                }, evs, this.eventOwner);
            } else if(e.button === 1) {

            } else if(e.button === 2) {
                const menu = ContextMenu.new(k => {
                    const rect = this.containerEl.getBoundingClientRect();
                    k.setPosition(e.clientX, e.clientY);
                    k.svgbutton("Pin Tab", "pin", 0.8, k2 => k2.setKeybind("Shift + MMB"));
                    k.svgbutton("Close Tab", "cross", 0.8, k2 => k2.setKeybind("MMB"));
                    k.svgbutton("Duplicate Tab", "duplicate", 0.7, k2 => k2.setKeybind("Ctrl + MMB"));
                    k.divider();
                    k.maxHeight = 150;
                    k.svgbutton("Remove Tabs", "trash", 0.8, k2 => {
                        k2.setChildCreator(k3 => {
                            k3.maxHeight = 150;
                            k3.tdivider("All Tabs");
                            k3.svgbutton("Close Other Tabs", "all", 0.8);
                            k3.svgbutton("Close All Tabs", "all", 0.8);
                            k3.svgbutton("Close Tabs to the Left", "all", 0.8);
                            k3.svgbutton("Close Tabs to the Right", "all", 0.8);
                            k3.svgbutton("Close Duplicate Tabs", "all", 0.8);
                            k3.tdivider("Unpinned Tabs");
                            k3.svgbutton("Close Other Tabs", "unpin", 0.8);
                            k3.svgbutton("Close All Tabs", "unpin", 0.8);
                            k3.svgbutton("Close Tabs to the Left", "unpin", 0.8);
                            k3.svgbutton("Close Tabs to the Right", "unpin", 0.8);
                            k3.svgbutton("Close Duplicate Tabs", "unpin", 0.8);
                            k3.tdivider("Pinned Tabs");
                            k3.svgbutton("Close Other Tabs", "pin", 0.8);
                            k3.svgbutton("Close All Tabs", "pin", 0.8);
                            k3.svgbutton("Close Tabs to the Left", "pin", 0.8);
                            k3.svgbutton("Close Tabs to the Right", "pin", 0.8);
                            k3.svgbutton("Close Duplicate Tabs", "pin", 0.8);
                        });
                    });
                    k.addTag("windowbar")
                });
                this.containerEl.setAttribute("data-contextmenu", "true");
                this.hasContextMenu = true;
                parentPrivate.updateTabsHovering();
                menu.removeEvent.once(() => {
                    this.containerEl.setAttribute("data-contextmenu", "false");
                    this.hasContextMenu = false;
                    parentPrivate.updateTabsHovering();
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

    public getWbarPrivate() {
        return WindowBarPrivate.get(WbarTabListPrivate.get(this.parent)!.parent)!;
    }

    public setWidth(v: number, gapRight: number) {
        this.tabSpace = v;
        this.width = v - gapRight;
        this.containerEl.style.width = this.width + "px";
        this.containerEl.style.opacity = v < 0 ? "0" : "";
    }

    public setLeft(v: number) {
        const parentPrivate = WbarTabListPrivate.get(this.parent)!;
        this.containerEl.style.left = v + "px";
        if(parentPrivate.rearranging !== 0 && this.rearranging === 0) {
            if(
                this.animLeft0 != null && this.animLeft0T != null && this.animLeft1 != null
                && this.animLeft1 === v && (performance.now() - this.animLeft0T) < 300
            ) {
                let anim = this.containerEl.animate([
                    { left: this.animLeft0 + "px" },
                    { left: this.animLeft1 + "px" },
                ], { duration: 300, easing: "ease" });
                anim.currentTime = performance.now() - this.animLeft0T;
            } else {
                this.containerEl.animate([
                    { left: this.left + "px" },
                    { left: v + "px" },
                ], { duration: 300, easing: "ease" });
                this.animLeft0 = this.left;
                this.animLeft1 = v;
                this.animLeft0T = performance.now();
            }
        }
        this.left = v;
    }

    public updateLayout() {
        const parentPrivate = WbarTabListPrivate.get(this.parent)!;
        this.containerEl.setAttribute("data-tabselected", parentPrivate.tabs[parentPrivate.selectedTabIndex] === this.public ? "true" : "false");
        let left = 0;
        let right = 0;
        const iconMargin = (WbarTabListCss.values.tabHeight - WbarTabListCss.values.tabIconSize) / 2;
        if(this.iconContainerEl !== undefined) {
            left += iconMargin;
            if(this.width < iconMargin * 2 + WbarTabListCss.values.tabIconSize) {
                this.iconContainerEl.style.left = (iconMargin + (this.width - (iconMargin * 2 + WbarTabListCss.values.tabIconSize)) / 2) + "px";
            } else {
                this.iconContainerEl.style.left = left + "px";
            }
            left += WbarTabListCss.values.tabIconSize;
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
        this.contentEl.appendChild(this.iconContainerEl);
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

    public getIndex() {
        const parentPrivate = WbarTabListPrivate.get(this.parent)!;
        return parentPrivate.tabs.indexOf(this.public);
    }

    public setIndex(i: number) {
        const parentPrivate = WbarTabListPrivate.get(this.parent)!;
        i = MathUtility.clamp(i, 0, parentPrivate.tabs.length - 1);
        const index0 = parentPrivate.tabs.indexOf(this.public);
        if(index0 === i)
            return;
        if(index0 === -1)
            return;
        let selectedTab = parentPrivate.tabs[parentPrivate.selectedTabIndex];
        parentPrivate.tabs.splice(index0, 1);
        parentPrivate.tabs.splice(i, 0, this.public);
        parentPrivate.selectedTabIndex = parentPrivate.tabs.indexOf(selectedTab);
        parentPrivate.updateLayout();
    }
}