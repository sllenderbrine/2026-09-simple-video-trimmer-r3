import { EventOwner, HtmlListener, MathUtility, TimeoutEvent, Vec2 } from "../../../Utility";
import { ContextMenu, ContextMenuChild, CtxmCss } from "../Public/ContextMenu";
import { CtxmButton } from "../Public/CtxmButton";
import { CtxmDivider } from "../Public/CtxmDivider";
import { CtxmButtonPrivate } from "./CtxmButtonPrivate";
import { CtxmDividerPrivate } from "./CtxmDividerPrivate";

const HEIGHT_PADDING = 6;

const privateMap = new WeakMap<ContextMenu, ContextMenuPrivate>();

export function getCtxmChildPrivate(child: ContextMenuChild) {
    switch(child.constructor) {
        case CtxmDivider:
            return CtxmDividerPrivate.get(child as CtxmDivider);
        case CtxmButton:
            return CtxmButtonPrivate.get(child as CtxmButton);
    }
}

export class ContextMenuPrivate {
    public static menu: ContextMenuPrivate | null = null;
    public public: ContextMenu;
    public children: ContextMenuChild[] = [];
    public childMenu: ContextMenuPrivate | null = null;
    public parentMenu: ContextMenuPrivate | null = null;
    public parentButton: CtxmButtonPrivate | null = null;
    public unhoverHideEvent: TimeoutEvent | null = null;
    public size = Vec2.zero();
    public targetSize = Vec2.zero();
    public position = Vec2.zero();
    public topLeft = Vec2.zero();
    public minSize = Vec2.zero();
    public maxSize = Vec2.new(300);
    public pivot = Vec2.zero();
    public pivotOffset = Vec2.zero();
    public pivotFlipX = false;
    public pivotFlipY = false;
    public hovering = false;
    public hoveringDescending = false;
    public hasScrollbar = false;
    public scrollbarHidden = false;
    public scrollbarScrub = false;
    public pauseLayoutUpdates = false;
    public headerPosition: "bottom" | "top" = "bottom";
    public eventOwner = new EventOwner();
    public scrollbarEvents = new EventOwner();
    public containerEl: HTMLDivElement;
    public backgroundContainerEl: HTMLDivElement;
    public backgroundEl: HTMLDivElement;
    public overlayEl: HTMLDivElement;
    public contentScrollEl: HTMLDivElement;
    public contentEl: HTMLDivElement;
    public interactScrollEl: HTMLDivElement;
    public interactEl: HTMLDivElement;
    public scrollbarEl?: HTMLDivElement;
    public scrollbarInteractEl?: HTMLDivElement;
    public headerEl?: HTMLDivElement;
    public visualEl: HTMLDivElement;
    constructor(
        obj: ContextMenu,
        parent?: CtxmButton,
    ) {
        privateMap.set(obj, this);
        this.public = obj;

        if(parent === undefined) {
            if(ContextMenuPrivate.menu !== null)
                ContextMenuPrivate.menu.remove();
            ContextMenuPrivate.menu = this;
        } else {
            const parentPrivate = CtxmButtonPrivate.get(parent)!;
            this.parentButton = parentPrivate;
            parentPrivate.childMenu = this;
            const parentMenuPrivate = ContextMenuPrivate.get(parentPrivate.menu)!;
            this.parentMenu = parentMenuPrivate;
            if(parentMenuPrivate.childMenu !== null)
                parentMenuPrivate.childMenu.remove();
            parentMenuPrivate.childMenu = this;
        }
    
        this.containerEl = document.createElement("div");
        this.containerEl.classList.add("contextmenu");
        this.containerEl.setAttribute("data-scrollbar-visible", "false");
        this.containerEl.setAttribute("data-scrollbar-hover", "false");
        document.body.appendChild(this.containerEl);
    
        this.visualEl = document.createElement("div");
        this.visualEl.classList.add("contextmenu-visual");
        this.containerEl.appendChild(this.visualEl);
    
        this.backgroundContainerEl = document.createElement("div");
        this.backgroundContainerEl.classList.add("contextmenu-backgroundcontainer");
        this.visualEl.appendChild(this.backgroundContainerEl);
    
        this.backgroundEl = document.createElement("div");
        this.backgroundEl.classList.add("contextmenu-background");
        this.backgroundContainerEl.appendChild(this.backgroundEl);

        this.contentScrollEl = document.createElement("div");
        this.contentScrollEl.classList.add("contextmenu-contentscroll");
        this.visualEl.appendChild(this.contentScrollEl);

        this.contentEl = document.createElement("div");
        this.contentEl.classList.add("contextmenu-content");
        this.contentScrollEl.appendChild(this.contentEl);

        this.interactScrollEl = document.createElement("div");
        this.interactScrollEl.classList.add("contextmenu-interactscroll");
        this.containerEl.appendChild(this.interactScrollEl);

        this.interactEl = document.createElement("div");
        this.interactEl.classList.add("contextmenu-interact");
        this.interactScrollEl.appendChild(this.interactEl);
    
        this.overlayEl = document.createElement("div");
        this.overlayEl.classList.add("contextmenu-overlay");
        this.visualEl.appendChild(this.overlayEl);

        this.interactScrollEl.addEventListener("wheel", e => {
            if(this.scrollbarScrub)
                e.preventDefault();
        });

        this.interactScrollEl.addEventListener("scroll", () => {
            this.updateContentScrollTop();
        });

        this.containerEl.addEventListener("mouseenter", () => {
            this.hovering = true;
            this.updateAncestorsHoveringDescending();
            this.scrollbarHidden = false;
            this.containerEl.setAttribute("data-scrollbar-visible", "true");
        });

        this.containerEl.addEventListener("mouseleave", () => {
            this.hovering = false;
            this.updateAncestorsHoveringDescending();
            this.scrollbarHidden = true;
            this.containerEl.setAttribute("data-scrollbar-visible", "false");
        });

        new HtmlListener(window, "resize", () => {
            this.updateLayout();
        }, this.eventOwner);

        let openTime = performance.now();
        new HtmlListener(window, "mousedown", e => {
            if(performance.now() - openTime < 200)
                return;
            if(!this.isInRectDescending(e.clientX, e.clientY)) {
                this.remove();
            }
        }, this.eventOwner);

        this.updateAncestorsHoveringDescending();
    }

    public static get(obj: ContextMenu) {
        return privateMap.get(obj);
    }

    public getUnseenHeight() {
        return this.targetSize.y - this.size.y;
    }

    public getScrollbarHeight() {
        const t = this.getUnseenHeight();
        let h = this.size.y - 12;
        h -= 0.5 * Math.min(t, 200);
        h -= 0.05 * Math.max(t - 200, 0);
        h = Math.max(h, 24);
        return h;
    }

    public updateContentScrollTop() {
        if(this.pauseLayoutUpdates)
            return;
        this.contentScrollEl.scrollTop = this.interactScrollEl.scrollTop;
        if(this.scrollbarInteractEl !== undefined) {
            const t = this.getUnseenHeight();
            const sh = this.getScrollbarHeight();
            this.scrollbarEl!.style.height = sh + "px";
            this.scrollbarInteractEl!.style.height = sh + "px";
            const remainingY = this.size.y - sh - 13;
            this.scrollbarEl!.style.top = (6 + this.interactScrollEl.scrollTop / t * remainingY) + "px";
            this.scrollbarInteractEl!.style.top = (6 + this.interactScrollEl.scrollTop / t * remainingY + this.interactScrollEl.scrollTop) + "px";
        }
    }

    public updateLayout() {
        if(this.pauseLayoutUpdates)
            return;
        let maxKeybindWidth = 0;
        let maxChildWidth = 0;
        let keybindWidthOfMaxWidthChild = 0;
        let currentTop = HEIGHT_PADDING;
        for(const child of this.children) {
            const priv = getCtxmChildPrivate(child)!;
            if(child.constructor === CtxmButton) {
                const priv2 = priv as CtxmButtonPrivate;
                priv2.updateTargetWidth();
                let childWidth = priv2.targetWidth;
                let childKeybindWidth = priv2.keybindWidth;
                if(childWidth > maxChildWidth) {
                    maxChildWidth = childWidth;
                    keybindWidthOfMaxWidthChild = childKeybindWidth;
                }
                if(childKeybindWidth > maxKeybindWidth)
                    maxKeybindWidth = childKeybindWidth;
                priv.setTop(currentTop);
                currentTop += CtxmCss.buttonHeight;
            } else if(child.constructor === CtxmDivider) {
                priv.setTop(currentTop + 5);
                currentTop += 10 + 1;
            }
        }

        const windowWidthLimit = window.innerWidth - 12;
        const windowHeightLimit = window.innerHeight - 12 - (this.headerEl === undefined ? 0 : 16);
        
        let menuTargetHeight = currentTop + HEIGHT_PADDING + 1;
        this.hasScrollbar = (menuTargetHeight > this.maxSize.y) || (menuTargetHeight > windowHeightLimit);
        let menuTargetWidth = maxChildWidth - keybindWidthOfMaxWidthChild + maxKeybindWidth;
        if(this.hasScrollbar)
            menuTargetWidth += 6;
        this.targetSize.fromComponents(menuTargetWidth, menuTargetHeight);

        let menuWidth = menuTargetWidth;
        if(menuWidth > this.maxSize.x)
            menuWidth = this.maxSize.x;
        if(menuWidth > windowWidthLimit)
            menuWidth = windowWidthLimit;
        if(menuWidth < this.minSize.x)
            menuWidth = this.minSize.x;
        let menuHeight = menuTargetHeight;
        if(menuHeight > this.maxSize.y)
            menuHeight = this.maxSize.y;
        if(menuHeight > windowHeightLimit)
            menuHeight = windowHeightLimit;
        if(menuHeight < this.minSize.y)
            menuHeight = this.minSize.y;
        this.size.fromComponents(menuWidth, menuHeight);
        
        let menuChildrenWidth = menuWidth;
        if(this.hasScrollbar)
            menuChildrenWidth -= 6;

        this.containerEl.style.width = menuWidth + "px";
        this.contentEl.style.width = menuWidth + "px";
        this.interactEl.style.width = menuWidth + "px";
        this.containerEl.style.height = menuHeight + "px";
        this.contentEl.style.height = menuTargetHeight + "px";
        this.interactEl.style.height = menuTargetHeight + "px";

        this.children.forEach((child, i) => {
            const priv = getCtxmChildPrivate(child)!;
            priv.setWidth(menuChildrenWidth);
            if(child.constructor === CtxmButton) {
                const priv2 = priv as CtxmButtonPrivate;
                priv2.updateStyleNeighboring(this.children[i - 1], this.children[i + 1]);
            }
        });

        if(this.hasScrollbar) {
            if(this.scrollbarEl === undefined) {
                this.scrollbarEl = document.createElement("div");
                this.scrollbarEl.classList.add("contextmenu-scrollbar");
                this.backgroundContainerEl.appendChild(this.scrollbarEl);
                
                this.scrollbarInteractEl = document.createElement("div");
                this.scrollbarInteractEl.classList.add("contextmenu-scrollbarinteract");
                this.interactScrollEl.appendChild(this.scrollbarInteractEl);

                let scrollbarInteract = this.scrollbarInteractEl;

                let evs = new EventOwner();
                let mdY = 0;
                let mdT = 0;
                let hover = false;
                new HtmlListener(this.scrollbarInteractEl, "mousedown", e => {
                    this.scrollbarScrub = true;
                    mdY = e.clientY;
                    mdT = this.interactScrollEl.scrollTop;
                    new HtmlListener(window, "mousemove", e => {
                        let dY = e.clientY - mdY;
                        let dSy = dY / (this.size.y - scrollbarInteract.offsetHeight - 13) * (this.targetSize.y - this.size.y);
                        this.interactScrollEl.scrollTo({
                            top: mdT + dSy,
                            behavior: "instant",
                        })
                    }, this.scrollbarEvents, this.eventOwner, evs);
                    new HtmlListener(window, "mouseup", () => {
                        this.scrollbarScrub = false;
                        evs.cancelEventConnections();
                        this.containerEl.setAttribute("data-scrollbar-hover", hover.toString());
                    }, this.scrollbarEvents, this.eventOwner, evs);
                }, this.scrollbarEvents, this.eventOwner);
                new HtmlListener(this.scrollbarInteractEl, "mouseenter", () => {
                    hover = true;
                    this.containerEl.setAttribute("data-scrollbar-hover", "true");
                }, this.scrollbarEvents, this.eventOwner);
                new HtmlListener(this.scrollbarInteractEl, "mouseleave", () => {
                    hover = false;
                    if(!this.scrollbarScrub)
                        this.containerEl.setAttribute("data-scrollbar-hover", "false");
                }, this.scrollbarEvents, this.eventOwner);
            }
        } else {
            if(this.scrollbarEl !== undefined) {
                this.scrollbarEl.remove();
                this.scrollbarInteractEl!.remove();
                delete this.scrollbarEl;
                delete this.scrollbarInteractEl;
                this.scrollbarEvents.cancelEventConnections();
                this.scrollbarScrub = false;
            }
        }

        this.updateContentScrollTop();
        this.updateScreenPosition();
    }

    public updateScreenPositionXPass() {
        if(this.pauseLayoutUpdates)
            return;
        const pivotXm = (this.pivot.x + this.pivotOffset.x / this.size.x) - 0.5;
        if(pivotXm <= 0) {
            const largeHalfW = (Math.abs(pivotXm) + 0.5) * this.size.x;
            // pivot is left of the menu's center
            if(this.position.x - largeHalfW < 6) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlipX = false;
            } else if(this.position.x + largeHalfW > window.innerWidth - 6) {
                // offscreen right-edge, flip
                this.pivotFlipX = true;
            } else {
                this.pivotFlipX = false;
            }
        } else {
            // pivot is right of the menu's center
            const largeHalfW = (Math.abs(pivotXm) + 0.5) * this.size.x;
            if(this.position.x - largeHalfW < 6) {
                // offscreen left-edge, flip
                this.pivotFlipX = true;
            } else if(this.position.x + largeHalfW > window.innerWidth - 6) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlipX = false;
            } else {
                this.pivotFlipX = false;
            }
        }
        if(this.pivotFlipX) {
            this.topLeft.x = this.position.x + this.size.x * (this.pivot.x - 1) + this.pivotOffset.x;
        } else {
            this.topLeft.x = this.position.x - this.size.x * this.pivot.x - this.pivotOffset.x;
        }
        this.topLeft.x = MathUtility.clamp(this.topLeft.x, 6, window.innerWidth - 6 - this.size.x);
        this.containerEl.style.left = `calc(round(down, ${this.topLeft.x}px, 4px) + 2px)`;
    }

    public updateScreenPositionYPass() {
        if(this.pauseLayoutUpdates)
            return;
        const pivotYm = (this.pivot.y + this.pivotOffset.y / this.size.y) - 0.5;
        if(pivotYm <= 0) {
            // pivot is above menu's center
            const largeHalfH = (Math.abs(pivotYm) + 0.5) * this.size.y;
            // pivot is left of the menu's center
            if(this.position.y - largeHalfH < 6 + (this.headerEl === undefined ? 0 : 16)) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlipY = false;
            } else if(this.position.y + largeHalfH > window.innerHeight - 6 - (this.headerEl === undefined ? 0 : 16)) {
                // offscreen bottom-edge, flip
                this.pivotFlipY = true;
            } else {
                this.pivotFlipY = false;
            }
        } else {
            // pivot is below menu's center
            const largeHalfH = (Math.abs(pivotYm) + 0.5) * this.size.y;
            if(this.position.y + largeHalfH > window.innerHeight - 6 - (this.headerEl === undefined ? 0 : 16)) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlipY = false;
            } else if(this.position.y - largeHalfH < 6 + (this.headerEl === undefined ? 0 : 16)) {
                // offscreen top-edge, flip
                this.pivotFlipY = true;
            } else {
                this.pivotFlipY = false;
            }
        }
        this.headerPosition = this.getIsPivotBottom() ? "top" : "bottom"
        this.containerEl.setAttribute("data-header-position", this.headerPosition);
        if(this.pivotFlipY) {
            this.topLeft.y = this.position.y + this.size.y * (this.pivot.y - 1) + this.pivotOffset.y;
        } else {
            this.topLeft.y = this.position.y - this.size.y * this.pivot.y - this.pivotOffset.y;
        }
        if(this.headerEl === undefined) {
            this.topLeft.y = MathUtility.clamp(this.topLeft.y, 6, window.innerHeight - 6 - this.size.y);
        } else {
            if(this.headerPosition === "top") {
                this.topLeft.y = MathUtility.clamp(this.topLeft.y, 6 + 16, window.innerHeight - 6 - this.size.y);
            } else {
                this.topLeft.y = MathUtility.clamp(this.topLeft.y, 6, window.innerHeight - 6 - 16 - this.size.y);
            }
        }
        this.containerEl.style.top = `calc(round(down, ${this.topLeft.y}px, 4px) + 2px)`;
    }

    public updateScreenPosition() {
        if(this.parentButton !== null) {
            this.pivot.y = 0;
            this.position.x = this.parentMenu!.topLeft.x + this.parentMenu!.size.x;
            this.position.y = this.parentMenu!.topLeft.y + this.parentButton.top - this.parentMenu!.public.scrollTop;
        }
        this.updateScreenPositionXPass();
        this.updateScreenPositionYPass();
        if(this.parentButton !== null && this.pivotFlipX) {
            this.position.y += 24;
            this.updateScreenPositionYPass();
            if(this.pivotFlipY) {
                this.pivot.y = 1;
                this.position.y = this.parentMenu!.topLeft.y + this.parentButton.top - this.parentMenu!.public.scrollTop;
                this.updateScreenPositionYPass();
            }
        } else if(this.parentButton !== null && this.pivotFlipY) {
            this.position.y += 24;
            this.updateScreenPositionYPass();
        }
    }

    public setHeader(text?: string | null) {
        if(text != null) {
            if(this.headerEl === undefined) {
                this.headerEl = document.createElement("div");
                this.headerEl.classList.add("contextmenu-header");
                this.visualEl.appendChild(this.headerEl);
            }
            this.headerEl.textContent = text;
        }
        if(text == null && this.headerEl !== undefined) {
            this.headerEl.remove();
            delete this.headerEl;
        }
    }

    public getIsPivotRight() {
        return (this.pivot.x > 0.5) !== this.pivotFlipX;
    }

    public getIsPivotBottom() {
        return (this.pivot.y > 0.5) !== this.pivotFlipY;
    }

    public animateOpen() {
        const dur = CtxmCss.openAnimationTime;
        let oX = (this.pivot.x + this.pivotOffset.x / this.size.x) * 100;
        let oY = (this.pivot.y + this.pivotOffset.y / this.size.y) * 100;
        const pivotRight = this.getIsPivotRight();
        const pivotBottom = this.getIsPivotBottom();
        if(pivotRight) oX = 100 - oX;
        if(pivotBottom) oY = 100 - oY;
        this.visualEl.style.transformOrigin = `${oX}% ${oY}%`;
        this.visualEl.animate([
            { scale: "0.5", opacity: "0", height: "0cqh", top: pivotBottom ? "100%" : "0%" },
            { scale: "1", opacity: "1", height: "100cqh", top: pivotBottom ? "0%" : "0%" },
        ], { duration: dur, easing: "ease" });
        this.contentScrollEl.animate([
            { height: "0cqh" },
            { height: "100cqh" },
        ], { duration: dur, easing: "ease" });
        this.backgroundContainerEl.animate([
            { height: "0cqh" },
            { height: "100cqh" },
        ], { duration: dur, easing: "ease" });
        this.interactScrollEl.animate([
            { opacity: "0", pointerEvents: "none" },
            { opacity: "0", pointerEvents: "none" },
        ], { duration: dur, easing: "ease" });
    }

    public animateClose() {
        const dur = CtxmCss.closeAnimationTime;
        let oX = (this.pivot.x + this.pivotOffset.x / this.size.x) * 100;
        let oY = (this.pivot.y + this.pivotOffset.y / this.size.y) * 100;
        const pivotRight = this.getIsPivotRight();
        const pivotBottom = this.getIsPivotBottom();
        if(pivotRight) oX = 100 - oX;
        if(pivotBottom) oY = 100 - oY;
        this.visualEl.style.transformOrigin = `${oX}% ${oY}%`;
        this.visualEl.getAnimations().forEach(v => v.cancel());
        this.contentScrollEl.getAnimations().forEach(v => v.cancel());
        this.backgroundContainerEl.getAnimations().forEach(v => v.cancel());
        this.visualEl.animate([
            { scale: "1", opacity: "1", height: "100cqh", top: pivotBottom ? "0%" : "0%" },
            { scale: "0.5", opacity: "0", height: "0cqh", top: pivotBottom ? "100%" : "0%" },
        ], { duration: dur, easing: "ease" });
        this.contentScrollEl.animate([
            { height: "100cqh" },
            { height: "0cqh" },
        ], { duration: dur, easing: "ease" });
        this.backgroundContainerEl.animate([
            { height: "100cqh" },
            { height: "0cqh" },
        ], { duration: dur, easing: "ease" });
        this.visualEl.style.scale = "0.5";
        this.visualEl.style.opacity = "0";
        this.visualEl.style.height = "0cqh";
        this.visualEl.style.top = this.pivotFlipY ? "100%" : "0%";
        this.contentScrollEl.style.height = "0cqh";
        this.backgroundContainerEl.style.height = "0cqh";
    }

    public remove() {
        const dur = CtxmCss.closeAnimationTime;
        this.eventOwner.cancelEventConnections();
        if(ContextMenuPrivate.menu === this)
            ContextMenuPrivate.menu = null;
        if(this.parentMenu !== null && this.parentMenu.childMenu === this)
            this.parentMenu.childMenu = null;
        if(this.parentButton !== null && this.parentButton.childMenu === this)
            this.parentButton.childMenu = null;
        this.parentMenu = null;
        if(this.childMenu !== null)
            this.childMenu.remove();
        this.interactScrollEl.remove();
        this.animateClose();
        setTimeout(() => {
            this.containerEl.remove();
        }, dur);
    }

    public isInRectDescending(x: number, y: number): boolean {
        if(
            x < this.topLeft.x
            || x > this.topLeft.x + this.size.x
            || y < this.topLeft.y
            || y > this.topLeft.y + this.size.y
        ) {
            if(this.childMenu === null)
                return false;
            return this.childMenu.isInRectDescending(x, y);
        }
        return true;
    }

    public isHoveringDescending(): boolean {
        if(this.hovering)
            return true;
        if(this.childMenu === null)
            return false;
        return this.childMenu.isHoveringDescending();
    }

    public updateAncestorsHoveringDescending() {
        this.hoveringDescending = this.isHoveringDescending();
        this.updateUnhoverHide(); 
        this.parentMenu?.updateAncestorsHoveringDescending();
    }

    public updateUnhoverHide() {
        if(this.parentMenu === null)
            return;
        const shouldShow = this.hoveringDescending || this.parentButton!.hovering;
        if(shouldShow && this.unhoverHideEvent !== null) {
            this.unhoverHideEvent.disconnect();
            this.unhoverHideEvent = null;
        } else if(!shouldShow && this.unhoverHideEvent === null) {
            this.unhoverHideEvent = new TimeoutEvent(() => {
                this.remove();
            }, 300, this.eventOwner);
        }
    }
}