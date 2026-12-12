import { WbarTabPrivate } from "../../Private/TabList/WbarTabPrivate";
import { WbarTabList } from "./WbarTabList";

export type WbarTabIconPreset = "folder" | "settings" | "clip";

export class WbarTab {
    private _private: WbarTabPrivate;
    constructor(parent: WbarTabList) {
        this._private = new WbarTabPrivate(this, parent);
    }

    public setTitle(v: string) {
        this._private.setTitle(v);
        this._private.updateLayout();
    }

    public setIcon(name: string | null) {
        this._private.setIcon(name);
        this._private.updateLayout();
    }
    
    public setIconScale(scale: number) {
        this._private.setIconScale(scale);
        this._private.updateLayout();
    }

    public setIconPreset(preset: WbarTabIconPreset) {
        this._private.setIconPreset(preset);
        this._private.updateLayout();
    }
}