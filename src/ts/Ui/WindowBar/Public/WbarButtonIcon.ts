import { WbarButtonIconPrivate } from "../Private/WbarButtonIconPrivate";
import { WbarButton } from "./WbarButton";
export * from "./WbarCss";

export class WbarButtonIcon {
    private _private: WbarButtonIconPrivate;
    constructor(parent: WbarButton) {
        this._private = new WbarButtonIconPrivate(this, parent)
    }

    public setSource(src: string) {
        this._private.setSource(src);
    }

    public setStrokeWidth(width: number) {
        this._private.setStrokeWidth(width);
    }

    public setScale(scale: number) {
        this._private.setScale(scale);
    }
}
