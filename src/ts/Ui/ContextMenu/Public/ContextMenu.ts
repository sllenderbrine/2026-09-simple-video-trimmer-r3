import { CtxmButton } from "./CtxmButton";
import { CtxmDivider } from "./CtxmDivider";
import { ContextMenuPrivate } from "../Private/ContextMenuPrivate";
import { EventOwner, Signal, SignalConnectionSettings } from "../../../Utility";
export * from "./CtxmCss";

// TODO
// - when there isnt enough room to flip across the pivot, flip at the halfway point rather than when there is fully enough room to flip.
// - pivots are just broken i think

export type ContextMenuChild = CtxmDivider | CtxmButton;

export interface CtxmRadioGroup {
    buttons: CtxmButton[];
    selected: CtxmButton | null;
    selectEvent: Signal<[selected: CtxmButton | null]>;
}

export class ContextMenu {
    private _private: ContextMenuPrivate;
    constructor(parent?: CtxmButton) {
        this._private = new ContextMenuPrivate(this, parent);
    }

    /**
     * The x-position on screen where the menu should be opened from.\
     * The actual position of the menu on screen is mostly determined based off this value.
     */
    public get x(): number {
        return this._private.position.x;
    }
    public set x(v: number) {
        this._private.position.x = v;
        this._private.updateScreenPosition();
    }

    /**
     * The y-position on screen where the menu should be opened from.\
     * The actual position of the menu on screen is mostly determined based off this value.
     */
    public get y(): number {
        return this._private.position.y;
    }
    public set y(v: number) {
        this._private.position.y = v;
        this._private.updateScreenPosition();
    }

    public get pivotX(): number {
        return this._private.pivot.x;
    }
    public set pivotX(v: number) {
        this._private.pivot.x = v;
        this._private.updateScreenPosition();
    }

    public get pivotY(): number {
        return this._private.pivot.y;
    }
    public set pivotY(v: number) {
        this._private.pivot.y = v;
        this._private.updateScreenPosition();
    }

    public get pivotOffsetX(): number {
        return this._private.pivotOffset.x;
    }
    public set pivotOffsetX(v: number) {
        this._private.pivotOffset.x = v;
        this._private.updateScreenPosition();
    }

    public get pivotOffsetY(): number {
        return this._private.pivotOffset.y;
    }
    public set pivotOffsetY(v: number) {
        this._private.pivotOffset.y = v;
        this._private.updateScreenPosition();
    }

    public get left() {
        return this._private.topLeft.x;
    }

    public get top() {
        return this._private.topLeft.y;
    }

    /** The target content width of the menu */
    public get targetWidth(): number {
        return this._private.targetSize.x;
    }

    /** The target content height of the menu */
    public get targetHeight(): number {
        return this._private.targetSize.y;
    }

    /** The width of the menu w/o padding */
    public get width(): number {
        return this._private.size.x;
    }

    /** The height of the menu w/o padding */
    public get height(): number {
        return this._private.size.y;
    }

    /** True if the on screen position was flipped around the pivot on the\
     * x position to avoid going off screen. */
    public get pivotFlipX(): boolean {
        return this._private.pivotFlipX;
    }

    /** True if the on screen position was flipped around the pivot on the\
     * y position to avoid going off screen. */
    public get pivotFlipY(): boolean {
        return this._private.pivotFlipY;
    }

    /** The content width of the menu can't go below this value */
    public get minWidth(): number {
        return this._private.minSize.x;
    }
    public set minWidth(v: number) {
        this._private.minSize.x = v;
        this._private.updateLayout();
    }

    /** The content height of the menu can't go below this value */
    public get minHeight(): number {
        return this._private.minSize.y;
    }
    public set minHeight(v: number) {
        this._private.minSize.y = v;
        this._private.updateLayout();
    }

    /** The content width of the menu can't go above this value */
    public get maxWidth(): number {
        return this._private.maxSize.x;
    }
    public set maxWidth(v: number) {
        this._private.maxSize.x = v;
        this._private.updateLayout();
    }

    /**
     * The height of the menu w/o padding can't go above this value.\
     * The menu will be scrollable if the content height exceeds it.
     */
    public get maxHeight(): number {
        return this._private.maxSize.y;
    }
    public set maxHeight(v: number) {
        this._private.maxSize.y = v;
        this._private.updateLayout();
    }

    public get hasScrollbar() {
        return this._private.hasScrollbar;
    }

    public get scrollTop() {
        return this._private.interactScrollEl.scrollTop;
    }

    public animateOpen() {
        this._private.animateOpen();
    }

    public getIsPivotRight() {
        return this._private.getIsPivotRight();
    }

    public getIsPivotBottom() {
        return this._private.getIsPivotBottom();
    }

    public static new(callback?: (k: ContextMenu) => void, parent?: CtxmButton) {
        const k = new ContextMenu(parent);
        k.setLayoutPause(true);
        callback?.(k);
        k.setLayoutPause(false);
        k.updateLayout();
        k.animateOpen();
        return k;
    }

    public button(callback?: (k: CtxmButton) => void) {
        const k = new CtxmButton(this);
        callback?.(k);
        return k;
    }

    public divider(callback?: (k: CtxmDivider) => void) {
        const k = new CtxmDivider(this);
        callback?.(k);
        return k;
    }

    public tdivider(title?: string | null, margin?: boolean) {
        const div = new CtxmDivider(this);
        div.setTitle(title);
        div.setPrefixMargin(margin ?? false);
        return div;
    }

    public textbutton(
        title: string,
        margin?: boolean,
        keybind?: string | null,
        childMenuCreator?: ((k: ContextMenu) => void) | null,
        onclick?: ((btn: CtxmButton, e: MouseEvent) => void) | null,
        ...onclickArgs: (SignalConnectionSettings<[e: MouseEvent]> | EventOwner | null)[]
    ) {
        const btn = new CtxmButton(this);
        btn.setPrefixMargin(margin ?? false);
        btn.setTitle(title);
        btn.setKeybind(keybind === undefined ? null : keybind);
        if(childMenuCreator)
            btn.setChildCreator(childMenuCreator);
        if(onclick) btn.clickEvent.connect(e => onclick(btn, e), ...onclickArgs);
    }

    public svgbutton(
        title: string,
        iconSrc: string,
        iconScale: number,
        keybind?: string | null,
        childMenuCreator?: ((k: ContextMenu) => void) | null,
        onclick?: ((btn: CtxmButton, e: MouseEvent) => void) | null,
        ...onclickArgs: (SignalConnectionSettings<[e: MouseEvent]> | EventOwner | null)[]
    ) {
        const btn = new CtxmButton(this);
        btn.setTitle(title);
        btn.setKeybind(keybind === undefined ? null : keybind);
        btn.setSvgIcon(iconSrc, iconScale);
        if(childMenuCreator)
            btn.setChildCreator(childMenuCreator);
        if(onclick) btn.clickEvent.connect(e => onclick(btn, e), ...onclickArgs);
    }

    public radiobutton(
        title: string,
        group: CtxmRadioGroup,
        value: boolean,
        onclick?: ((btn: CtxmButton, e: MouseEvent) => void) | null,
        ...onclickArgs: (SignalConnectionSettings<[e: MouseEvent]> | EventOwner | null)[]
    ) {
        const btn = new CtxmButton(this);
        btn.addRadioButton(group, value);
        btn.setTitle(title);
        if(onclick) btn.clickEvent.connect(e => onclick(btn, e), ...onclickArgs);
    }

    public radiogroup() {
        const group: CtxmRadioGroup = {
            buttons: [],
            selected: null,
            selectEvent: new Signal(),
        };
        return group;
    }

    public checkbox(
        title: string,
        value: boolean,
        onclick?: ((btn: CtxmButton, e: MouseEvent) => void) | null,
        ...onclickArgs: (SignalConnectionSettings<[e: MouseEvent]> | EventOwner | null)[]
    ) {
        const btn = new CtxmButton(this);
        btn.addCheckbox(value);
        btn.setTitle(title);
        if(onclick) btn.clickEvent.connect(e => onclick(btn, e), ...onclickArgs);
    }

    public setHeader(text?: string | null) {
        this._private.setHeader(text);
    }

    public setPosition(x: number, y: number) {
        this._private.position.x = x;
        this._private.position.y = y;
        this._private.updateLayout();
    }
    
    public setPivot(x: number, y: number) {
        this._private.pivot.x = x;
        this._private.pivot.y = y;
        this._private.updateLayout();
    }
    
    public setPivotOffset(x: number, y: number) {
        this._private.pivotOffset.x = x;
        this._private.pivotOffset.y = y;
        this._private.updateLayout();
    }

    public setLayoutPause(v: boolean) {
        this._private.pauseLayoutUpdates = v;
    }

    public updateLayout() {
        if(this._private.pauseLayoutUpdates) {
            this._private.pauseLayoutUpdates = false;
            this._private.updateLayout();
            this._private.pauseLayoutUpdates = true;
        } else {
            this._private.updateLayout();
        }
    }

    public remove() {
        this._private.remove();
    }
}