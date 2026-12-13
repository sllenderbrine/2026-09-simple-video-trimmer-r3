import { WbarButtonPrivate } from "../../Private/Main/WbarButtonPrivate";
import { WbarButtonIcon } from "./WbarButtonIcon";
import { WindowBar } from "../WindowBar";

export class WbarButton {
    private _private: WbarButtonPrivate;
    constructor(parent: WindowBar) {
        this._private = new WbarButtonPrivate(this, parent);
    }

    public get clickEvent() {
        return this._private.clickEvent;
    }

    public icon(name: string, scale: number, callback?: (k: WbarButtonIcon) => void) {
        this._private.icon(name, scale, callback);
    }

    public setActiveIcon(index: number) {
        this._private.setActiveIcon(index);
    }

    public setVisible(v: boolean) {
        this._private.setVisible(v);
    }
}