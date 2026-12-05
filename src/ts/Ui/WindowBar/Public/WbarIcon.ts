import { WbarIconPrivate } from "../Private/WbarIconPrivate";
export * from "./WbarCss";

export class WbarIcon {
    private _private: WbarIconPrivate;
    constructor(name: string, scale: number) {
        this._private = new WbarIconPrivate(this, name, scale);
    }
}