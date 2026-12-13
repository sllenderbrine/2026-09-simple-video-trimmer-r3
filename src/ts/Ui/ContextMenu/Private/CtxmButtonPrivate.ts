import { EventOwner, IntervalEvent, MathUtility, Signal } from "../../../Utility";
import { ContextMenu, ContextMenuChild, CtxmCss, CtxmRadioGroup } from "../Public/ContextMenu";
import { CtxmButton } from "../Public/CtxmButton";
import { ContextMenuPrivate } from "./ContextMenuPrivate";

const TEXT_PADDING = 12;

const privateMap = new WeakMap<CtxmButton, CtxmButtonPrivate>();

export class CtxmButtonPrivate {
    public public: CtxmButton;
    public menu: ContextMenu;
    public keybindWidth = 0;
    public targetWidth = 0;
    public prefixIconScale = 1;
    public textOverflowX = 0;
    public width = 0;
    public top = 0;
    public textOverflow = false;
    public textOverflowFlip = false;
    public textOverflowScrub = false;
    public prefixMargin = false;
    public hovering = false;
    public checkboxValue?: boolean;
    public childCreator?: (k: ContextMenu) => void;
    public childMenu: ContextMenuPrivate | null = null;
    public radioGroup?: CtxmRadioGroup;
    public overflowReadUpdate?: IntervalEvent;
    public clickEvent = new Signal<[e: MouseEvent]>();
    public eventOwner = new EventOwner();
    public containerEl: HTMLDivElement;
    public interactEl: HTMLButtonElement;
    public titleContainerEl?: HTMLDivElement;
    public titleEl?: HTMLDivElement;
    public keybindEl?: HTMLDivElement;
    public prefixIconEl?: HTMLDivElement;
    public radioButtonEl?: HTMLDivElement;
    public checkboxEl?: HTMLDivElement;
    public expandIconEl?: HTMLDivElement;
    constructor(obj: CtxmButton, menu: ContextMenu) {
        privateMap.set(obj, this);
        this.public = obj;
        this.menu = menu;

        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("contextmenu-button");
        this.containerEl.ondragstart = e => e.preventDefault();

        this.interactEl = document.createElement("button");
        this.interactEl.classList.add("contextmenu-buttoninteract");

        const menuPrivate = ContextMenuPrivate.get(menu)!;
        menuPrivate.contentEl.appendChild(this.containerEl);
        menuPrivate.interactEl.appendChild(this.interactEl);
        menuPrivate.children.push(obj);
        menuPrivate.updateLayout();

        let hoverX = 0;
        this.interactEl.addEventListener("mouseenter", () => {
            if(!this.textOverflow)
                return;
            if(this.overflowReadUpdate !== undefined)
                return;
            const dt = 1 / 60;
            let x = 0;
            let autoX = 0;
            let autoX2 = 0;
            let autoSmooth = false;
            let flip = false;
            let scrub = false;
            let titleRect = null;
            let scrubX = 0;
            let scrubX2 = 0;
            let scrubX3 = 0;
            let scrubFlip = false;
            this.overflowReadUpdate = new IntervalEvent(() => {
                if(this.titleEl === undefined)
                    return;
                if(!this.textOverflow)
                    return;
                titleRect = this.titleContainerEl!.getBoundingClientRect();
                scrubX = (scrubFlip ? titleRect.right - hoverX : hoverX - titleRect.left) / titleRect.width;
                if(scrubX >= 0 && scrubX <= 1) {
                    if(!scrub) {
                        scrubX3 = x;
                        scrub = true;
                    }
                    const cw = this.titleContainerEl!.offsetWidth;
                    const ml = this.titleEl.offsetWidth - cw;
                    scrubX2 = MathUtility.clamp(-(scrubX * 1.4 - 0.2) * ml, -ml, 0);
                    scrubX3 = MathUtility.easeAnimation(scrubX3, scrubX2, dt * 15, dt * 60);
                    this.titleEl.style.left = MathUtility.clamp(scrubX3, -ml, 0) + "px";
                } else {
                    if(scrub) {
                        autoX2 = scrubX3;
                        autoSmooth = true;
                        scrub = false;
                    }
                    if(flip) {
                        const cw = this.titleContainerEl!.offsetWidth;
                        const ml = this.titleEl.offsetWidth - cw;
                        if(x < -ml)
                            x += 60 * dt;
                        else
                            x += ml * 4 * dt;
                        if(x > 50) {
                            x = 50;
                            flip = !flip;
                        }
                        autoX = MathUtility.clamp(x, -ml, 0);
                        if(autoSmooth) {
                            autoX2 = MathUtility.easeAnimation(autoX2, autoX, dt * 15, dt * 60);
                            if(MathUtility.isClose(autoX2, autoX))
                                autoSmooth = false;
                        } else {
                            autoX2 = autoX;
                        }
                        this.titleEl.style.left = autoX2 + "px";
                    } else {
                        const cw = this.titleContainerEl!.offsetWidth;
                        const ml = this.titleEl.offsetWidth - cw;
                        x -= 60 * dt;
                        if(x < -ml - 50) {
                            x = -ml - 50;
                            flip = !flip;
                        }
                        autoX = MathUtility.clamp(x, -ml, 0);
                        if(autoSmooth) {
                            autoX2 = MathUtility.easeAnimation(autoX2, autoX, dt * 15, dt * 60);
                            if(MathUtility.isClose(autoX2, autoX))
                                autoSmooth = false;
                        } else {
                            autoX2 = autoX;
                        }
                        this.titleEl.style.left = autoX2 + "px";
                    }
                }
            }, dt * 1000, this.eventOwner);
        });

        this.interactEl.addEventListener("mouseleave", () => {
            if(this.overflowReadUpdate === undefined)
                return;
            this.overflowReadUpdate.disconnect();
            delete this.overflowReadUpdate;
            if(this.titleEl !== undefined)
                this.titleEl.style.left = "0px";
        });

        this.interactEl.addEventListener("mousemove", e => {
            hoverX = e.clientX;
        });

        this.interactEl.addEventListener("mousedown", (e) => {
            if(e.button !== 0)
                return;
            if(this.radioButtonEl !== undefined) {
                this.setRadioButtonValue(true);
            }
            if(this.checkboxEl !== undefined) {
                this.setCheckboxValue(!(this.checkboxValue ?? false));
            }
            this.clickEvent.fire(e);
        });

        this.interactEl.addEventListener("mouseenter", () => {
            this.hovering = true;
            if(this.childMenu !== null) {
                this.childMenu.updateUnhoverHide();
            }
            if(this.childCreator !== undefined && this.childMenu === null) {
                ContextMenu.new(this.childCreator, this.public);
            }
        })

        this.interactEl.addEventListener("mouseleave", () => {
            this.hovering = false;
            if(this.childMenu !== null) {
                this.childMenu.updateUnhoverHide();
            }
        });
    }

    public static get(obj: CtxmButton) {
        return privateMap.get(obj);
    }

    public updateTargetWidth() {
        this.targetWidth = 0;
        if(this.prefixMargin) {
            this.targetWidth += 30;
        }
        if(this.prefixIconEl !== undefined) {
            this.targetWidth += 30;
        }
        if(this.radioButtonEl !== undefined) {
            this.targetWidth += 30;
        }
        if(this.checkboxEl !== undefined) {
            this.targetWidth += 30;
        }
        if(this.titleEl) {
            this.targetWidth += this.titleEl.offsetWidth + TEXT_PADDING * 2;
            if(this.prefixIconEl || this.radioButtonEl || this.checkboxEl)
                this.targetWidth += 8;
        }
        if(this.keybindEl) {
            let s = this.keybindEl.style.width;
            this.keybindEl.style.width = "fit-content";
            this.keybindWidth = this.keybindEl.offsetWidth;
            this.targetWidth += this.keybindWidth + TEXT_PADDING * 2;
            this.keybindEl.style.width = s;
        }
        if(this.expandIconEl !== undefined) {
            this.targetWidth += 30;
        }
    }

    public setTop(top: number) {
        this.top = top;
        this.containerEl.style.top = top + "px";
        this.interactEl.style.top = top + "px";
    }

    public setWidth(width: number) {
        this.width = width;
        this.containerEl.style.width = width + "px";
        let left = 0;
        let right = 0;
        if(this.prefixMargin) {
            left += 6;
            left += 24;
        }
        if(this.prefixIconEl !== undefined) {
            left += 6;
            this.prefixIconEl.style.left = left + "px";
            left += 24;
        }
        if(this.radioButtonEl !== undefined) {
            left += 6;
            this.radioButtonEl.style.left = left + "px";
            left += 24;
        }
        if(this.checkboxEl !== undefined) {
            left += 6;
            this.checkboxEl.style.left = left + "px";
            left += 24;
        }
        if(this.expandIconEl !== undefined) {
            right += 6;
            this.expandIconEl.style.right = right + "px";
            right += 24;
        }
        if(this.keybindEl !== undefined) {
            this.keybindEl.style.width = this.keybindWidth + "px";
            right += this.keybindWidth + TEXT_PADDING * 2;
            this.keybindEl.style.left = (width - right + TEXT_PADDING) + "px";
        }
        if(this.keybindEl === undefined) {
            right += 12;
        }
        if(this.titleEl !== undefined) {
            left += TEXT_PADDING;
            this.titleContainerEl!.style.left = left + "px";
            this.titleContainerEl!.style.width = (width - right - left) + "px";
            this.textOverflow = this.titleEl.offsetWidth > this.titleContainerEl!.offsetWidth;
        } else {
            this.textOverflow = false;
        }
        this.interactEl.style.width = (width - 12 + (this.menu.hasScrollbar ? -2 : 0)) + "px";
        this.interactEl.style.left = 6 + "px";
    }

    public setTitle(text: string | null) {
        if(text === null) {
            if(this.titleEl !== undefined) {
                this.titleContainerEl!.remove();
                this.titleEl.remove();
                delete this.titleContainerEl;
                delete this.titleEl;
            }
        } else {
            if(this.titleEl === undefined) {
                this.titleContainerEl = document.createElement("div");
                this.titleContainerEl.classList.add("contextmenu-titlecontainer");
                this.containerEl.appendChild(this.titleContainerEl);

                this.titleEl = document.createElement("div");
                this.titleEl.classList.add("contextmenu-title");
                this.titleContainerEl.appendChild(this.titleEl);
            }
            this.titleEl.textContent = text;
        }
    }

    public setKeybind(text: string | null) {
        if(text === null) {
            if(this.keybindEl !== undefined) {
                this.keybindEl.remove();
                delete this.keybindEl;
                this.keybindWidth = 0;
            }
        } else {
            if(this.keybindEl === undefined) {
                this.keybindEl = document.createElement("div");
                this.keybindEl.classList.add("contextmenu-keybind");
                this.containerEl.appendChild(this.keybindEl);
            }
            let contentEl = document.createElement("div");
            this.keybindEl.innerHTML = "";
            this.keybindEl.appendChild(contentEl);
            contentEl.classList.add("contextmenu-keybindcontent");

            const partsIn = text.split(" ");
            const partsOut = [""];
            for(let i=0; i<partsIn.length; i++) {
                const partIn = partsIn[i]!;
                switch(partIn) {
                    case "MMB": partsOut.push("MMB", ""); break;
                    case "LMB": partsOut.push("LMB", ""); break;
                    case "RMB": partsOut.push("RMB", ""); break;
                    default: partsOut[partsOut.length - 1]! += partIn + (i === partsIn.length - 1 ? "" : " "); break;
                }
            }
            (async () => {
                for(const partOut of partsOut) {
                    switch(partOut) {
                        case "MMB": await this.addKeybindIcon(contentEl, "middle-mouse", 0.7); break;
                        case "LMB": await this.addKeybindIcon(contentEl, "left-mouse", 0.7); break;
                        case "RMB": await this.addKeybindIcon(contentEl, "right-mouse", 0.7); break;
                        default: this.addKeybindText(contentEl, partOut);
                    }
                }
                ContextMenuPrivate.get(this.menu)?.updateLayout();
            })();
        }
    }

    public addKeybindText(parent: HTMLDivElement, text: string) {
        const textContainer = document.createElement("div");
        textContainer.classList.add("contextmenu-keybindtext");
        textContainer.textContent = text;
        parent.appendChild(textContainer);
    }

    public async addKeybindIcon(parent: HTMLDivElement, iconName: string, iconScale: number) {
        await fetch("./src/icons/" + iconName + ".svg").then(res => res.text()).then(text => {
            const iconContainer = document.createElement("div");
            iconContainer.classList.add("contextmenu-keybindicon");
            iconContainer.style.setProperty("--icon-scale", iconScale.toString());
            iconContainer.innerHTML = text;
            parent.appendChild(iconContainer);
        });
    }

    public setPrefixIcon(src: string | null) {
        if(src === null) {
            if(this.prefixIconEl !== undefined) {
                this.prefixIconEl.remove();
                delete this.prefixIconEl;
            }
        } else {
            let icon = this.prefixIconEl;
            if(icon === undefined) {
                icon = document.createElement("div");
                icon.classList.add("contextmenu-prefixicon");
                this.containerEl.appendChild(icon);
                this.prefixIconEl = icon;
            }
            fetch(src).then(res => res.text()).then(text => {
                icon.innerHTML = text;
                const svg = icon.querySelector("svg");
                if(svg !== null) {
                    svg.style.scale = this.prefixIconScale.toString();
                }
            });
        }
    }

    public setPrefixIconScale(scale: number) {
        this.prefixIconScale = scale;
        if(this.prefixIconEl === undefined)
            return;
        const svg = this.prefixIconEl.querySelector("svg");
        if(svg !== null) {
            svg.style.scale = this.prefixIconScale.toString();
        }
    }

    public updateStyleNeighboring(prev: ContextMenuChild | undefined, next: ContextMenuChild | undefined) {
        const isPrefixIconConnector = (child?: ContextMenuChild) => {
            if(child === undefined)
                return false;
            if(child.constructor !== CtxmButton)
                return false;
            const priv = CtxmButtonPrivate.get(child)!;
            if(priv.prefixIconEl === undefined)
                return false;
            return true;
        }
        const isButtonConnector = (child?: ContextMenuChild) => {
            if(child === undefined)
                return false;
            if(child.constructor !== CtxmButton)
                return false;
            return true;
        }
        const setStyles = (el: HTMLElement, getIsConnector: (child?: ContextMenuChild) => boolean) => {
            el.setAttribute("data-connector-prev", getIsConnector(prev).toString());
            el.setAttribute("data-connector-next", getIsConnector(next).toString());
        }
        if(this.prefixIconEl !== undefined)
            setStyles(this.prefixIconEl, isPrefixIconConnector);
        setStyles(this.interactEl, isButtonConnector);
    }

    public addRadioButton(group: CtxmRadioGroup, value?: boolean) {
        if(this.radioButtonEl === undefined) {
            this.radioButtonEl = document.createElement("div");
            this.radioButtonEl.classList.add("contextmenu-radiobutton");
            this.radioButtonEl.innerHTML = `
                <div class='contextmenu-radiobuttoncontent'>
                    <div class='contextmenu-radiobuttoncontentinner'></div>
                </div>
            `;
            this.containerEl.appendChild(this.radioButtonEl);
            group.buttons.push(this.public);
            this.radioGroup = group;
            if(value === true)
                this.setRadioButtonValue(true);
        }
    }

    public setRadioButtonValue(value: boolean) {
        if(this.radioButtonEl === undefined)
            return;
        if(value && this.radioGroup!.selected !== this.public) {
            this.radioGroup!.selected = this.public;
            for(const btn of this.radioGroup!.buttons) {
                CtxmButtonPrivate.get(btn)!.updateRadioButtonValue();
            }
            this.radioGroup!.selectEvent.fire(this.public);
        } else if(!value && this.radioGroup!.selected === this.public) {
            this.radioGroup!.selected = null;
            for(const btn of this.radioGroup!.buttons) {
                CtxmButtonPrivate.get(btn)!.updateRadioButtonValue();
            }
            this.radioGroup!.selectEvent.fire(null);
        }
    }

    public updateRadioButtonValue() {
        if(this.radioButtonEl === undefined)
            return;
        const value = this.radioGroup!.selected === this.public;
        this.radioButtonEl.setAttribute("data-value", (value ?? false).toString());
    }

    public addCheckbox(value?: boolean) {
        if(this.checkboxEl === undefined) {
            this.checkboxEl = document.createElement("div");
            this.checkboxEl.classList.add("contextmenu-checkbox");
            this.checkboxEl.innerHTML = `
                <div class='contextmenu-checkboxcontent'>
                    <div class='contextmenu-checkboxcontentinner'></div>
                </div>
            `;
            this.containerEl.appendChild(this.checkboxEl);
            this.setCheckboxValue(value ?? false);
        }
    }

    public setCheckboxValue(value: boolean) {
        this.checkboxValue = value;
        if(this.checkboxEl === undefined)
            return;
        this.checkboxEl.setAttribute("data-value", (value ?? false).toString());
    }

    public setPrefixMargin(value: boolean) {
        this.prefixMargin = value;
    }

    public setChildCreator(callback: (k: ContextMenu) => void) {
        if(this.expandIconEl === undefined) {
            this.expandIconEl = document.createElement("div");
            this.expandIconEl.classList.add("contextmenu-expandicon");
            this.containerEl.appendChild(this.expandIconEl);
            let icon = this.expandIconEl;
            fetch("./src/icons/triangle-fill.svg").then(res => res.text()).then(text => {
                icon.innerHTML = text;
                const svg = icon.querySelector("svg");
                if(svg !== null) {
                    svg.style.scale = "0.6";
                    svg.style.rotate = "90deg";
                }
            });
        }
        this.childCreator = callback;
    }
}