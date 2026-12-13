import { WbarTab } from "../../Public/TabList/WbarTab";
import { WbarTabList } from "../../Public/TabList/WbarTabList";
import { WindowBar } from "../../Public/WindowBar";
import { WbarTabPrivate } from "./WbarTabPrivate";
import { WindowBarPrivate } from "../WindowBarPrivate";
import { WbarTabListCss } from "../../Public/TabList/WbarTabListCss";
import { EventOwner } from "../../../../Utility";

const privateMap = new WeakMap<WbarTabList, WbarTabListPrivate>();

export class WbarTabListPrivate {
    public public: WbarTabList;
    public parent: WindowBar;
    public width = 0;
    public rearranging = 0;
    public tabs: WbarTab[] = [];
    public selectedTabIndex = 0;
    public eventOwner = new EventOwner();
    public containerEl: HTMLDivElement;
    public newButtonEl: HTMLDivElement;
    constructor(obj: WbarTabList, parent: WindowBar) {
        this.public = obj;
        this.parent = parent;
        privateMap.set(obj, this);
        
        const parentPrivate = WindowBarPrivate.get(parent)!;

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar-tablist");
        this.containerEl.setAttribute("data-tauri-drag-region", "");
        parentPrivate.containerEl.appendChild(this.containerEl);

        this.newButtonEl = document.createElement("div");
        this.newButtonEl.classList.add("windowbar-newbutton");
        this.containerEl.appendChild(this.newButtonEl);

        fetch("./src/icons/plus.svg").then(res => res.text()).then(text => {
            this.newButtonEl.innerHTML = text;
        });

        parentPrivate.fullscreenChangedEvent.connect(v => {
            if(v) {
                this.containerEl.removeAttribute("data-tauri-drag-region");
            } else {
                this.containerEl.setAttribute("data-tauri-drag-region", "");
            }
        }, this.eventOwner);

        let tab0 = new WbarTab(obj);
        tab0.setTitle("Videos");
        tab0.setIconPreset("folder");
        let tab1 = new WbarTab(obj);
        tab1.setTitle("Settings");
        tab1.setIconPreset("settings");
        let tab2 = new WbarTab(obj);
        tab2.setTitle("clip.mp4");
        tab2.setIconPreset("clip");
    }
    
    public static get(obj: WbarTabList) {
        return privateMap.get(obj);
    }

    public setWidth(v: number) {
        this.width = v;
        this.containerEl.style.width = v + "px";
    }

    public setLeft(v: number) {
        this.containerEl.style.left = v + "px";
    }

    public updateLayout() {
        let left = 0;
        let right = 0;
        left += WbarTabListCss.values.tabsPanelMargin;
        right += WbarTabListCss.values.tabIconSize;
        let tabWidth = (this.width - left - right) / this.tabs.length;
        tabWidth = Math.min(tabWidth, WbarTabListCss.values.tabMaxWidth);
        let tabGapRight = tabWidth < 50 ? (tabWidth < 25 ? 0 : 3) : 6;
        for(const tab of this.tabs) {
            const priv = WbarTabPrivate.get(tab)!;
            priv.setWidth(tabWidth, tabGapRight);
            priv.setLeft(left);
            priv.updateLayout();
            left += tabWidth;
        }
        this.newButtonEl.style.left = left + "px";
        this.updateTabsHovering();
    }

    public updateTabsHovering() {
        for(let i=0; i<this.tabs.length; i++) {
            const tab = this.tabs[i]!;
            const tabPriv = WbarTabPrivate.get(tab)!;
            const nextTab = this.tabs[i + 1];
            if(nextTab === undefined) {
                tabPriv.containerEl.setAttribute("data-nexthover", "false");
                tabPriv.containerEl.setAttribute("data-nextselected", "false");
                tabPriv.containerEl.setAttribute("data-nextcontextmenu", "false");
            } else {
                const nextTabPriv = WbarTabPrivate.get(nextTab)!;
                tabPriv.containerEl.setAttribute("data-nexthover", nextTabPriv.hovering ? "true" : "false");
                tabPriv.containerEl.setAttribute("data-nextselected", i + 1 === this.selectedTabIndex ? "true" : "false");
                tabPriv.containerEl.setAttribute("data-nextcontextmenu", nextTabPriv.hasContextMenu ? "true" : "false");
            }
        }
    }

    public updateRearrangingHtmlData() {
        this.containerEl.setAttribute("data-rearranging", this.rearranging > 0 ? "true" : "false");
    }
}