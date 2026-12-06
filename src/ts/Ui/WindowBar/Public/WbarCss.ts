import { CssUtility } from "../../../Utility";

export namespace WbarCss {
    export let menuHeight = 32;
    export let buttonWidth = 42;
    export let smallButtonWidth = 34;
    export let tabsPanelMargin = 8;

    export let source = `
        .windowbar {
            position: absolute;
            left: 0px;
            top: 0px;
            height: ${menuHeight}px;
            width: 100%;
            background-color: var(--bw1);
        }

        .windowbar-button {
            position: absolute;
            height: ${menuHeight}px;
            width: ${buttonWidth}px;
            cursor: pointer;
            background-color: transparent;
            color: var(--bw3);
            transition: background-color 0.1s ease;
        }

        .windowbar-exitbutton {
            transition: background-color 0.1s ease, color 0.1s ease!important;
        }

        .windowbar-button:hover {
            background-color: var(--bw1b);
        }

        .windowbar-button:hover.windowbar-exitbutton {
            background-color: rgb(219, 17, 20);
            color: white;
        }

        .windowbar-icon {
            position: absolute;
            left: 0px;
            top: 0px;
            width: 100%;
            height: 100%;
            --icon-scale: 1;

            svg {
                width: 100%;
                height: 100%;
                scale: var(--icon-scale);
            }
        }
        
        .windowbar-smallbutton {
            width: ${smallButtonWidth}px;
            color: var(--bw2);
            scale: 0.7;
            border-radius: 6px;
            transition: background-color 0.1s ease, color 0.1s ease;
        }

        .windowbar-smallbutton-open {
            background-color: var(--bw2);
            color: var(--bw1);
        }

        .windowbar-smallbutton-open:hover {
            background-color: var(--bw2);
        }
    `;
    export let stylesheet = CssUtility.adoptStyle(source);
}