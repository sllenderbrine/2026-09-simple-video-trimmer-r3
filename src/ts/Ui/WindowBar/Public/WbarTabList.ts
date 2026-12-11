import { WbarTabListPrivate } from "../Private/WbarTabListPrivate";
import { WindowBar } from "./WindowBar";

export class WbarTabList {
    private _private: WbarTabListPrivate;
    constructor(parent: WindowBar) {
        this._private = new WbarTabListPrivate(this, parent);
    }
}