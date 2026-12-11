import { ContextMenu } from "../Public/ContextMenu";
import { CtxmDivider } from "../Public/CtxmDivider";
import { ContextMenuPrivate } from "./ContextMenuPrivate";

const privateMap = new WeakMap<CtxmDivider, CtxmDividerPrivate>();

export class CtxmDividerPrivate {
    public prefixMargin = false;
    public containerEl: HTMLDivElement;
    public rightEl?: HTMLDivElement;
    public titleEl?: HTMLDivElement;
    public menu: ContextMenu;
    constructor(obj: CtxmDivider, menu: ContextMenu) {
        privateMap.set(obj, this);

        this.menu = menu;

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("contextmenu-divider");
        this.containerEl.ondragstart = e => e.preventDefault();
        
        const menuPrivate = ContextMenuPrivate.get(menu)!;
        menuPrivate.contentEl.appendChild(this.containerEl);
        menuPrivate.children.push(obj);
        menuPrivate.updateLayout();
    }

    public static get(obj: CtxmDivider) {
        return privateMap.get(obj);
    }

    public setTop(top: number) {
        this.containerEl.style.top = top + "px";
        if(this.titleEl !== undefined) {
            this.titleEl.style.top = (top - 8) + "px";
            this.rightEl!.style.top = top + "px";
        }
    }

    public setWidth(width: number) {
        let left = 8;
        if(this.prefixMargin)
            left += 34;
        if(this.titleEl !== undefined) {
            this.rightEl!.style.right = (8 + (this.menu.hasScrollbar ? 10 : 0)) + "px";
            this.containerEl.style.left = left + "px";
            left += this.prefixMargin ? 20 : 40;
            this.titleEl.style.left = left + "px"
            left += 16
            this.rightEl!.style.width = (width - this.titleEl.offsetWidth - left + (this.menu.hasScrollbar ? -4 : 0)) + "px";
            this.containerEl.style.width = (this.prefixMargin ? 12 : 32) + "px";
        } else {
            this.containerEl.style.left = left + "px";
            left += 8;
            this.containerEl.style.width = (width - left + (this.menu.hasScrollbar ? -4 : 0)) + "px";
        }
    }

    public setTitle(text?: string | null) {
        if(text != null) {
            if(this.titleEl === undefined) {
                const menuPrivate = ContextMenuPrivate.get(this.menu)!;

                this.titleEl = document.createElement("div");
                this.titleEl.classList.add("contextmenu-dividertitle");
                menuPrivate.contentEl.appendChild(this.titleEl);

                this.rightEl = document.createElement("div");
                this.rightEl.classList.add("contextmenu-dividerright");
                menuPrivate.contentEl.appendChild(this.rightEl);
            }
            this.titleEl.textContent = text;
        }
        if(this.titleEl !== undefined && text == null) {
            this.titleEl.remove();
            this.rightEl!.remove();
            delete this.titleEl;
            delete this.rightEl;
        }
    }

    public setPrefixMargin(value: boolean) {
        this.prefixMargin = value;
    }
}