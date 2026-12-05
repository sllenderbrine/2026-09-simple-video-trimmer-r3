import { WbarButtonPrivate } from "../Private/WbarButtonPrivate";
import { WindowBar } from "./WindowBar";
export * from "./WbarCss";

export class WbarButton {
    private _private: WbarButtonPrivate;
    constructor(parent: WindowBar) {
        this._private = new WbarButtonPrivate(this, parent);
    }
}