import { CssUtility } from "../../../../Utility";
import { WbarMainCss } from "../Main/WbarMainCss";

export namespace WbarTabListCss {
    export namespace values {
        export let tabsPanelMargin = 6;
        export let tabsPanelGapRight = 24;
        export let tabHeight = WbarMainCss.values.menuHeight - tabsPanelMargin - WbarMainCss.values.menuSpaceY;
        export let tabRadius = 6;
        export let tabRadiusInvert = 6;
        export let tabMaxWidth = 150;
        export let tabIconSize = 20;
        export let tabCloseSize = 18;
        export let tabDragStartThreshold = 16;
    }

    export let source: string;
    export let stylesheet: HTMLStyleElement;
    
    export function updateStyle() {
        stylesheet?.remove();
        source = `
            .windowbar-tablist {
                position: absolute;
                top: 0px;
                height: ${WbarMainCss.values.menuHeight}px;
                overflow: hidden;
            }

            .windowbar-tab {
                position: absolute;
                bottom: 0px;
                height: ${WbarMainCss.values.menuHeight}px;
                z-index: 1;
                --tabbg: transparent;
                --tabbg-anim-s: 0.3s;
            }

            .windowbar-tab[data-tabselected="true"][data-tabpinned="true"] {
                filter: drop-shadow(0px 0px 2px var(--bw3));
            }

            .windowbar-tabclip {
                position: absolute;
                left: 0px;
                top: 0px;
                width: 100%;
                height: 100%;
                overflow: hidden;
            }

            .windowbar-tabcontent {
                position: absolute;
                left: 0px;
                bottom: 0px;
                width: 100%;
                height: ${values.tabHeight}px;
                border-top-left-radius: ${values.tabRadius}px;
                border-top-right-radius: ${values.tabRadius}px;
                background-color: var(--tabbg);
                transition: background-color var(--tabbg-anim-s) ease;
            }

            .windowbar-radiusinvertleft, .windowbar-radiusinvertright {
                position: absolute;
                bottom: 0px;
                width: ${values.tabRadiusInvert}px;
                height: ${values.tabRadiusInvert}px;
                color: var(--bw1);

                svg {
                    position: absolute;
                    left: 0px;
                    top: 0px;
                    width: 100%;
                    height: 100%;
                }
            }

            .windowbar-radiusinvertleft {
                right: 100%;
                scale: -1 1;
            }

            .windowbar-radiusinvertright {
                left: 100%;
            }

            .windowbar-tabicon {
                position: absolute;
                width: ${values.tabIconSize}px;
                height: ${values.tabIconSize}px;
                left: 0px;
                top: 50%;
                translate: 0% -50%;
                --icon-scale: 1;
                color: var(--bw2);

                svg {
                    width: 100%;
                    height: 100%;
                    scale: var(--icon-scale);
                }
            }

            .windowbar-tabicon[data-icon-name="folder-fill"] {
                color: rgb(246, 166, 28);
            }

            .windowbar-tabicon[data-icon-name="settings"] {
                color: rgb(125, 125, 125);
            }

            .windowbar-tabicon[data-icon-name="film"] {
                color: rgb(255, 85, 130);
            }

            .windowbar-tabtitle {
                position: absolute;
                left: 0px;
                top: 50%;
                translate: 0% -50%;
                color: var(--bw3);
                user-select: none;
                pointer-events: none;
                white-space: nowrap;
                overflow: hidden;
            }

            .windowbar-tabdivider {
                position: absolute;
                top: ${WbarMainCss.values.menuHeight - values.tabHeight + values.tabHeight / 2}px;
                left: 100%;
                width: 2px;
                height: 16px;
                translate: -50% -50%;
                background-color: var(--bw1b);
                transition: background-color 0.3s ease;
                transition-delay: 0.2s;
            }
                
            .windowbar-tab[data-tabselected="false"]:has(.windowbar-tabclip:hover), .windowbar-tab[data-contextmenu="true"] {
                --tabbg: color-mix(in srgb, var(--bw1b) 40%, var(--bw1));
                --tabbg-anim-s: 0.1s;
                .windowbar-radiusinvertleft, .windowbar-radiusinvertright {
                    color: color-mix(in srgb, var(--bw1b) 40%, var(--bw1));
                }
                .windowbar-tabdivider {
                    background-color: transparent;
                    transition: background-color 0.1s ease;
                }
            }

            .windowbar-tab[data-tabselected="true"] {
                --tabbg: var(--bw1b);
                --tabbg-anim-s: 0.1s;
                z-index: 2;
                .windowbar-radiusinvertleft, .windowbar-radiusinvertright {
                    color: var(--bw1b);
                }
                .windowbar-tabtitle {
                    color: var(--bw4);
                }
                .windowbar-tabdivider {
                    background-color: transparent;
                    transition: background-color 0.1s ease;
                }
            }
                
            .windowbar-tab[data-nextselected="true"], .windowbar-tab[data-nexthover="true"], .windowbar-tab[data-nextcontextmenu="true"] {
                .windowbar-tabdivider {
                    background-color: transparent;
                    transition: background-color 0.1s ease;
                }
            }

            .windowbar-tabclose {
                position: absolute;
                width: ${values.tabCloseSize}px;
                height: ${values.tabCloseSize}px;
                top: 50%;
                translate: 0% -50%;
                color: transparent;
                transition: color 0.3s ease, background-color 0.3s ease;
                border-radius: 50%;
                --icon-scale: 0.95;

                svg {
                    width: 100%;
                    height: 100%;
                    scale: var(--icon-scale);
                }
            }

            .windowbar-tab[data-tabselected="false"]:has(.windowbar-tabclip:hover) {
                .windowbar-tabclose:not(:hover) {
                    color: var(--bw2);
                    background-color: var(--tabbg);
                    transition: color 0.1s ease, background-color 0.3s ease;
                }
            }

            .windowbar-tab[data-tabselected="true"]:has(.windowbar-tabclip:hover) {
                .windowbar-tabclose:not(:hover) {
                    color: var(--bw3);
                    background-color: var(--tabbg);
                    transition: color 0.1s ease, background-color 0.1s ease;
                }
            }

            .windowbar-tab[data-tabselected="true"] .windowbar-tabclose:hover {
                background-color: color-mix(in srgb, var(--bw1b) 50%, var(--bw2));
                color: var(--bw3);
                transition: color 0.1s ease, background-color 0.1s ease;
            }

            .windowbar-tab[data-tabselected="false"] .windowbar-tabclose:hover {
                background-color: color-mix(in srgb, var(--bw1b) 70%, var(--bw2));
                color: var(--bw3);
                transition: color 0.1s ease, background-color 0.1s ease;
            }

            .windowbar-newbutton {
                position: absolute;
                width: ${values.tabIconSize}px;
                height: ${values.tabIconSize}px;
                top: ${values.tabsPanelMargin + WbarMainCss.values.menuSpaceY + (values.tabHeight - values.tabIconSize) / 2}px;
                color: var(--bw2);
                transition: color 0.3s ease, background-color 0.3s ease;
                border-radius: 50%;
                --icon-scale: 1.1;

                svg {
                    width: 100%;
                    height: 100%;
                    scale: var(--icon-scale);
                }
            }

            .windowbar-newbutton:hover {
                background-color: color-mix(in srgb, var(--bw1b) 50%, var(--bw1b));
                color: var(--bw3);
                transition: color 0.1s ease, background-color 0.1s ease;
            }

            .windowbar-tablist[data-rearranging="true"] .windowbar-newbutton {
                background-color: transparent;
                color: transparent;
                transition: color 0.3s ease, background-color 0.3s ease;
            }
        `;
        stylesheet = CssUtility.adoptStyle(source);
    }

    updateStyle();
}