import { WbarIcon } from "../Public/WbarIcon";

const privateMap = new WeakMap<WbarIcon, WbarIconPrivate>();

export class WbarIconPrivate {
    public public: WbarIcon;
    public containerEl: HTMLDivElement;
    constructor(obj: WbarIcon, name: string, scale: number) {
        this.public = obj;
        privateMap.set(obj, this);

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("windowbar-icon");
        this.containerEl.style.setProperty("--icon-scale", scale + "");

        fetch("./src/icons/" + name + ".svg").then(res => res.text()).then(text => {
            this.containerEl.innerHTML = text;
        });
    }
        
    public static get(obj: WbarIcon) {
        return privateMap.get(obj);
    }
}