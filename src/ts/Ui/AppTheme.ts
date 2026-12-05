import { CssUtility } from "../Utility";

export namespace AppTheme {
    export function setTheme(theme: string, t: number = 0) {
        let transitionStyle = CssUtility.adoptStyle(`
            * {
                transition: background-color ${t}s ease,
                    color ${t}s ease,
                    outline-color ${t}s ease,
                    border-color ${t}s ease,
                    box-shadow ${t}s ease,
                    filter ${t}s ease,
                    backdrop-filter ${t}s ease
                    !important;
            }
        `);
        document.documentElement.dataset.theme = theme;
        setTimeout(() => { transitionStyle.remove() }, t * 1000);
    }

    export function getTheme() {
        return document.documentElement.dataset.theme;
    }
}