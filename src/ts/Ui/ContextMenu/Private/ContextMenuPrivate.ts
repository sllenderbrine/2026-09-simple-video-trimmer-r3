import { EventOwner, HtmlListener, MathUtility, Signal, TimeoutEvent, Vec2 } from "../../../Utility";
import { ContextMenu, ContextMenuChild, CtxmCss } from "../Public/ContextMenu";
import { CtxmButton } from "../Public/CtxmButton";
import { CtxmDivider } from "../Public/CtxmDivider";
import { CtxmButtonPrivate } from "./CtxmButtonPrivate";
import { CtxmDividerPrivate } from "./CtxmDividerPrivate";

const HEIGHT_PADDING = 6;

const privateMap = new WeakMap<ContextMenu, ContextMenuPrivate>();

export interface CtxmOpenAnimationData {
    duration: number;
    startTime: number;
    type: "open" | "close";
    originX: number;
    originY: number;
    scale0: number;
    scale1: number;
    opacity0: number;
    opacity1: number;
    height0: number;
    height1: number;
    top0: number;
    top1: number;
}

export function getCtxmChildPrivate(child: ContextMenuChild) {
    switch(child.constructor) {
        case CtxmDivider:
            return CtxmDividerPrivate.get(child as CtxmDivider);
        case CtxmButton:
            return CtxmButtonPrivate.get(child as CtxmButton);
    }
}

export class ContextMenuPrivate {
    public static currentlyOpenMenu: ContextMenuPrivate | null = null;
    public static recentlyRemovedMenu: ContextMenuPrivate | null = null;
    public public: ContextMenu;
    public children: ContextMenuChild[] = [];
    public idToChild = new Map<string, ContextMenuChild>();
    public tags = new Set<string>();
    public childMenu: ContextMenuPrivate | null = null;
    public parentMenu: ContextMenuPrivate | null = null;
    public parentButton: CtxmButtonPrivate | null = null;
    public size = Vec2.zero();
    public targetSize = Vec2.zero();
    public position = Vec2.zero();
    public topLeft = Vec2.zero();
    public minSize = Vec2.zero();
    public maxSize = Vec2.new(300);
    public pivotSpan = Vec2.zero();
    public pivotOffset = Vec2.zero();
    public removedTime: number | null = null;
    public openedTime: number = performance.now();
    public headerPosition: "bottom" | "top" = "bottom";
    public pivotFlippedX = false;
    public pivotFlippedY = false;
    public hovering = false;
    public hoveringDescending = false;
    public hasScrollbar = false;
    public scrollbarHidden = false;
    public scrollbarScrub = false;
    public pauseLayoutUpdates = false;
    public openAnimationData: CtxmOpenAnimationData | null = null;
    public openAnimations: Animation[] = [];
    public removeEvent = new Signal<[]>();
    public unhoverHideEvent: TimeoutEvent | null = null;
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
            if(ContextMenuPrivate.currentlyOpenMenu !== null)
                ContextMenuPrivate.currentlyOpenMenu.remove();
            ContextMenuPrivate.currentlyOpenMenu = this;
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
        this.containerEl.ondragstart = e => e.preventDefault();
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

        new HtmlListener(window, "mousedown", e => {
            if(performance.now() - this.openedTime < 15)
                return;
            if(!this.isInRectDescending(e.clientX, e.clientY)) {
                this.remove();
            }
        }, this.eventOwner);

        new HtmlListener(this.containerEl, "mousedown", e => {
            if(e.button === 1) {
                this.remove();
            }
        }, this.eventOwner);

        this.updateAncestorsHoveringDescending();
    }

    public static get(obj: ContextMenu) {
        return privateMap.get(obj);
    }

    public getHiddenScrollableHeight() {
        return this.targetSize.y - this.size.y;
    }

    public getScrollbarHeight() {
        const t = this.getHiddenScrollableHeight();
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
            const t = this.getHiddenScrollableHeight();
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
        let maxChildWidth = 0;
        let currentTop = HEIGHT_PADDING;
        for(const child of this.children) {
            const priv = getCtxmChildPrivate(child)!;
            if(child.constructor === CtxmButton) {
                const priv2 = priv as CtxmButtonPrivate;
                priv2.updateTargetWidth();
                let childWidth = priv2.targetWidth;
                if(childWidth > maxChildWidth) {
                    maxChildWidth = childWidth;
                }
                priv.setTop(currentTop);
                currentTop += CtxmCss.values.buttonHeight;
            } else if(child.constructor === CtxmDivider) {
                priv.setTop(currentTop + 5);
                currentTop += 10 + 1;
            }
        }

        const windowWidthLimit = window.innerWidth - 12;
        const windowHeightLimit = window.innerHeight - 12 - (this.headerEl === undefined ? 0 : 16);
        
        let menuTargetHeight = currentTop + HEIGHT_PADDING + 1;
        this.hasScrollbar = (menuTargetHeight > this.maxSize.y) || (menuTargetHeight > windowHeightLimit);
        let menuTargetWidth = maxChildWidth;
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
                    this.updateUnhoverHide();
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
                        // this.updateUnhoverHide(); this is not updated intentionally.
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
        this.updateAnimation();
    }

    public getTargetPivotX() {
        return this.pivotSpan.x + this.pivotOffset.x / this.size.x;
    }

    public getTargetPivotY() {
        return this.pivotSpan.y + this.pivotOffset.y / this.size.y;
    }

    public getIsFinalPivotRight() {
        return (this.getTargetPivotX() > 0.5) !== this.pivotFlippedX;
    }

    public getIsFinalPivotBottom() {
        return (this.getTargetPivotY() > 0.5) !== this.pivotFlippedY;
    }

    public updateScreenPositionXPass() {
        if(this.pauseLayoutUpdates)
            return;
        const pivotX = this.getTargetPivotX();
        const wbp = CtxmCss.values.windowMargin;
        const centerOverlap = Math.max(this.size.x * 2 - (window.innerWidth - wbp * 2), 0);
        if(pivotX <= 0.5) {
            const largeHalfW = (1 - pivotX) * this.size.x;
            if(this.position.x - largeHalfW < wbp - centerOverlap / 2) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlippedX = false;
            } else if(this.position.x + largeHalfW > window.innerWidth - wbp) {
                // offscreen right-edge, flip
                this.pivotFlippedX = true;
            } else {
                this.pivotFlippedX = false;
            }
        } else {
            const largeHalfW = pivotX * this.size.x;
            if(this.position.x + largeHalfW > window.innerWidth - wbp + centerOverlap / 2) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlippedX = false;
            } else if(this.position.x - largeHalfW < wbp) {
                // offscreen left-edge, flip
                this.pivotFlippedX = true;
            } else {
                this.pivotFlippedX = false;
            }
        }
        if(this.pivotFlippedX) {
            this.topLeft.x = this.position.x + this.size.x * (pivotX - 1);
        } else {
            this.topLeft.x = this.position.x - this.size.x * pivotX;
        }
        this.topLeft.x = MathUtility.clamp(this.topLeft.x, wbp, window.innerWidth - wbp - this.size.x);
        this.containerEl.style.left = `calc(round(down, ${this.topLeft.x}px, 4px) + 2px)`;
    }

    public updateScreenPositionYPass() {
        if(this.pauseLayoutUpdates)
            return;
        const pivotY = this.getTargetPivotY();
        const wbp = CtxmCss.values.windowMargin;
        const headerWbp = this.headerEl === undefined ? 0 : 16;
        const centerOverlap = Math.max(this.size.y * 2 - (window.innerHeight - wbp * 2 - headerWbp * 2), 0);
        if(pivotY <= 0.5) {
            // pivot is above menu's center
            const largeHalfH = (1 - pivotY) * this.size.y;
            // pivot is left of the menu's center
            if(this.position.y - largeHalfH < wbp + headerWbp - centerOverlap / 2) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlippedY = false;
            } else if(this.position.y + largeHalfH > window.innerHeight - wbp - headerWbp) {
                // offscreen bottom-edge, flip
                this.pivotFlippedY = true;
            } else {
                this.pivotFlippedY = false;
            }
        } else {
            // pivot is below menu's center
            const largeHalfH = pivotY * this.size.y;
            if(this.position.y + largeHalfH > window.innerHeight - wbp - headerWbp + centerOverlap / 2) {
                // if flipped it will go offscreen, so dont flip
                this.pivotFlippedY = false;
            } else if(this.position.y - largeHalfH < wbp + headerWbp) {
                // offscreen top-edge, flip
                this.pivotFlippedY = true;
            } else {
                this.pivotFlippedY = false;
            }
        }
        this.headerPosition = this.getIsFinalPivotBottom() ? "top" : "bottom"
        this.containerEl.setAttribute("data-header-position", this.headerPosition);
        if(this.pivotFlippedY) {
            this.topLeft.y = this.position.y + this.size.y * (pivotY - 1);
        } else {
            this.topLeft.y = this.position.y - this.size.y * pivotY;
        }
        if(this.headerEl === undefined) {
            this.topLeft.y = MathUtility.clamp(this.topLeft.y, wbp, window.innerHeight - wbp - this.size.y);
        } else {
            if(this.headerPosition === "top") {
                this.topLeft.y = MathUtility.clamp(this.topLeft.y, wbp + 16, window.innerHeight - wbp - this.size.y);
            } else {
                this.topLeft.y = MathUtility.clamp(this.topLeft.y, wbp, window.innerHeight - wbp - 16 - this.size.y);
            }
        }
        this.containerEl.style.top = `calc(round(down, ${this.topLeft.y}px, 4px) + 2px)`;
    }

    public updateScreenPosition() {
        if(this.parentButton !== null) {
            this.pivotSpan.y = 0;
            this.position.x = this.parentMenu!.topLeft.x + this.parentMenu!.size.x;
            this.position.y = this.parentMenu!.topLeft.y + this.parentButton.top - this.parentMenu!.public.scrollTop;
        }
        this.updateScreenPositionXPass();
        this.updateScreenPositionYPass();
        if(this.parentButton !== null && this.pivotFlippedX) {
            this.position.y += 24;
            this.updateScreenPositionYPass();
            if(this.pivotFlippedY) {
                this.pivotSpan.y = 1;
                this.position.y = this.parentMenu!.topLeft.y + this.parentButton.top - this.parentMenu!.public.scrollTop;
                this.updateScreenPositionYPass();
            }
        } else if(this.parentButton !== null && this.pivotFlippedY) {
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

    public stopOpenAnimation() {
        const data = this.openAnimationData;
        this.openAnimations.forEach(v => {
            v.cancel();
        });
        if(data?.type === "open") {
            this.visualEl.style.transformOrigin = "";
            this.visualEl.style.scale = "";
            this.visualEl.style.opacity = "";
            this.visualEl.style.height = "";
            this.visualEl.style.top = "";
            this.contentScrollEl.style.height = "";
            this.backgroundContainerEl.style.height = "";
            this.interactScrollEl.style.opacity = "";
            this.interactScrollEl.style.pointerEvents = "";
        }
        this.openAnimationData = null;
        this.openAnimations = [];
    }

    public updateAnimation() {
        const data = this.openAnimationData;
        if(data === null)
            return;
        const ms = performance.now() - data.startTime;
        const durMs = data.duration * 1000;
        this.openAnimations = [];
        if(ms > durMs) {
            this.openAnimationData = null;
            return;
        }
        const pivotBottomFinal = this.getIsFinalPivotBottom();
        let oX = this.getTargetPivotX() * 100;
        let oY = this.getTargetPivotY() * 100;
        if(this.pivotFlippedX) oX = 100 - oX;
        if(this.pivotFlippedY) oY = 100 - oY;
        data.originX = oX;
        data.originY = oY;
        data.top0 = data.type === "open" ? (pivotBottomFinal ? 1 : 0) : 0;
        data.top1 = data.type === "close" ? (pivotBottomFinal ? 1 : 0) : 0;
        this.visualEl.style.transformOrigin = `${data.originX}% ${data.originY}%`;
        this.openAnimations.push(this.visualEl.animate([
            { scale: data.scale0 + "", opacity: data.opacity0 + "", height: (data.height0 * 100) + "cqh", top: (data.top0 * 100) + "%" },
            { scale: data.scale1 + "", opacity: data.opacity1 + "", height: (data.height1 * 100) + "cqh", top: (data.top1 * 100) + "%" },
        ], { duration: durMs, easing: "ease" }));
        this.openAnimations.push(this.contentScrollEl.animate([
            { height: (data.height0 * 100) + "cqh" },
            { height: (data.height1 * 100) + "cqh" },
        ], { duration: durMs, easing: "ease" }));
        this.openAnimations.push(this.backgroundContainerEl.animate([
            { height: (data.height0 * 100) + "cqh" },
            { height: (data.height1 * 100) + "cqh" },
        ], { duration: durMs, easing: "ease" }));
        this.openAnimations.push(this.interactScrollEl.animate([
            { opacity: "0", pointerEvents: "none" },
            { opacity: "0", pointerEvents: "none" },
        ], { duration: durMs, easing: "ease" }));
        this.openAnimations.forEach(v => v.currentTime = ms);
    }

    public createOpenAnimationDataOpen() {
        this.openAnimationData = {
            duration: CtxmCss.values.openAnimationTime,
            startTime: performance.now(),
            type: "open",
            originX: 0,
            originY: 0,
            scale0: 0.5,
            scale1: 1,
            opacity0: 0,
            opacity1: 1,
            height0: 0,
            height1: 1,
            top0: 0,
            top1: 0,
        };
    }

    public createOpenAnimationDataClose() {
        this.openAnimationData = {
            duration: CtxmCss.values.closeAnimationTime,
            startTime: performance.now(),
            type: "close",
            originX: 0,
            originY: 0,
            scale0: 1,
            scale1: 0.5,
            opacity0: 1,
            opacity1: 0,
            height0: 1,
            height1: 0,
            top0: 0,
            top1: 0,
        };
        const data = this.openAnimationData;
        this.visualEl.style.scale = data.scale1 + "";
        this.visualEl.style.opacity = data.opacity1 + "";
        this.visualEl.style.height = (data.height1 * 100) + "cqh";
        this.visualEl.style.top = (data.top1 * 100) + "%";
        this.contentScrollEl.style.height = (data.height1 * 100) + "cqh";
        this.backgroundContainerEl.style.height = (data.height1 * 100) + "cqh";
        this.interactScrollEl.style.opacity = "0";
        this.interactScrollEl.style.pointerEvents = "none";
    }

    public remove() {
        this.removeEvent.fire();
        this.eventOwner.cancelEventConnections();
        this.removedTime = performance.now();
        if(ContextMenuPrivate.currentlyOpenMenu === this) {
            ContextMenuPrivate.recentlyRemovedMenu = this;
            ContextMenuPrivate.currentlyOpenMenu = null;
            setTimeout(() => {
                if(ContextMenuPrivate.recentlyRemovedMenu === this)
                    ContextMenuPrivate.recentlyRemovedMenu = null;
            }, 15);
        }
        if(this.parentMenu !== null && this.parentMenu.childMenu === this)
            this.parentMenu.childMenu = null;
        if(this.parentButton !== null && this.parentButton.childMenu === this)
            this.parentButton.childMenu = null;
        this.parentMenu = null;
        if(this.childMenu !== null)
            this.childMenu.remove();
        this.interactScrollEl.remove();
        this.createOpenAnimationDataClose();
        this.updateAnimation();
        setTimeout(() => {
            this.containerEl.remove();
        }, (this.openAnimationData?.duration ?? 0) * 1000);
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
        const shouldShow = this.hoveringDescending || this.parentButton!.hovering || this.scrollbarScrub;
        if(shouldShow && this.unhoverHideEvent !== null) {
            this.unhoverHideEvent.disconnect();
            this.unhoverHideEvent = null;
        } else if(!shouldShow && this.unhoverHideEvent === null) {
            this.unhoverHideEvent = new TimeoutEvent(() => {
                this.remove();
            }, 300, this.eventOwner);
        }
    }

    public addTag(...tags: string[]) {
        for(const tag of tags)
            this.tags.add(tag);
    }

    public removeTag(tag: string) {
        this.tags.delete(tag);
    }

    public hasTag(tag: string) {
        return this.tags.has(tag);
    }
}