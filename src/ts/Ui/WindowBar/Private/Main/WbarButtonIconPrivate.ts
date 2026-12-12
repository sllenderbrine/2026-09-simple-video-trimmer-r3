import { WbarButton } from "../../Public/Main/WbarButton";
import { WbarButtonIcon } from "../../Public/Main/WbarButtonIcon";
import { WbarButtonPrivate } from "./WbarButtonPrivate";

const privateMap = new WeakMap<WbarButtonIcon, WbarButtonIconPrivate>();

export class WbarButtonIconPrivate {
    public public: WbarButtonIcon;
    public containerEl: HTMLDivElement;
    public scale: number = 1;
    public strokeWidth: number | null = null;
    constructor(obj: WbarButtonIcon, parent: WbarButton) {
        this.public = obj;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar-icon");
        this.containerEl.ondragstart = e => e.preventDefault();

        const parentPriv = WbarButtonPrivate.get(parent)!;
        this.containerEl.style.display = parentPriv.iconIndex === parentPriv.icons.length ? "block" : "none";
        parentPriv.icons.push(obj);
        parentPriv.containerEl.appendChild(this.containerEl);
    }
        
    public static get(obj: WbarButtonIcon) {
        return privateMap.get(obj);
    }

    public setSource(src: string) {
        fetch(src).then(res => res.text()).then(text => {
            this.containerEl.innerHTML = text;
            const path = this.containerEl.querySelector("path");
            if(path != null)
                path.setAttribute("stroke-width", this.strokeWidth + "");
        });
    }

    public setStrokeWidth(width: null | number) {
        this.strokeWidth = width;
        const path = this.containerEl.querySelector("path");
        if(path != null)
            path.setAttribute("stroke-width", this.strokeWidth + "");
    }

    public setScale(scale: number) {
        this.scale = scale;
        this.containerEl.style.setProperty("--icon-scale", scale + "");
    }
}