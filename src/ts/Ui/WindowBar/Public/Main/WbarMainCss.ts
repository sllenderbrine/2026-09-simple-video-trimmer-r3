import { CssUtility } from "../../../../Utility";

export namespace WbarMainCss {
    export namespace values {
        export let menuHeight = 32;
        export let menuSpaceY = 0;
        export let buttonWidth = 42;
        export let exitButtonPaddingRight = 4;
        export let smallButtonWidth = 34;
        export let toolMenuHeight = 32;
        export let hideTimeout = 0.5;
    }

    export let source: string;
    export let stylesheet: HTMLStyleElement;
    
    export function updateStyle() {
        stylesheet?.remove();
        source = `
            .windowbar {
                position: absolute;
                left: 0px;
                top: 0px;
                height: ${values.menuHeight}px;
                width: 100%;
                background-color: var(--bw1);
                transition: top 0.3s ease;
            }

            .windowbar-main {
                position: absolute;
                left: 0px;
                top: 0px;
                width: 100%;
                height: 100%;
            }
                
            .windowbar[data-hidden="true"] {
                top: ${-values.menuHeight}px;
                .windowbar-main {
                    pointer-events: none;
                }
            }

            .windowbar-button {
                position: absolute;
                height: ${values.menuHeight - values.menuSpaceY}px;
                width: ${values.buttonWidth}px;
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
                background-color: rgb(219, 17, 44);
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

            .windowbar-exitbutton > .windowbar-icon {
                left: -1px;
            }
            
            .windowbar-smallbutton {
                width: ${values.smallButtonWidth}px;
                color: var(--bw2);
                scale: 0.7;
                border-radius: 6px;
                transition: background-color 0.1s ease, color 0.1s ease;
            }

            .windowbar-smallbutton[data-contextmenu="true"] {
                background-color: var(--bw2);
                color: var(--bw1);
            }

            .windowbar-smallbutton[data-contextmenu="true"]:hover {
                background-color: var(--bw2);
            }

            .windowbar-toolmenu {
                position: absolute;
                left: 0px;
                top: 100%;
                width: 100%;
                height: ${values.toolMenuHeight}px;
                background-color: var(--bw1b);
                box-sizing: border-box;
                z-index: 3;
                transition: height 0.3s ease;
            }

            .windowbar-toolmenu[data-hidden="true"] {
                height: 0px;
            }
        `;
        stylesheet = CssUtility.adoptStyle(source);
    }

    updateStyle();
}