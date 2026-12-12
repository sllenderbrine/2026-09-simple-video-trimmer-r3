import { CssUtility } from "../../../Utility";

export namespace WbarCss {
    export let menuHeight = 32;
    export let menuSpaceY = 0;
    export let buttonWidth = 42;
    export let exitButtonPaddingRight = 4;
    export let smallButtonWidth = 34;
    export let tabsPanelMargin = 6;
    export let tabsPanelGapRight = 24;
    export let tabHeight = menuHeight - tabsPanelMargin - menuSpaceY;
    export let tabRadius = 6;
    export let tabRadiusInvert = 6;
    export let tabMaxWidth = 150;
    export let toolMenuHeight = 32;
    export let tabIconSize = 20;
    export let tabDragStartThreshold = 16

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
            height: ${menuHeight - menuSpaceY}px;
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
            width: ${smallButtonWidth}px;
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

        .windowbar-tablist {
            position: absolute;
            top: 0px;
            height: ${menuHeight}px;
            overflow: hidden;
        }

        .windowbar-tab {
            position: absolute;
            bottom: 0px;
            height: ${menuHeight}px;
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
            height: ${tabHeight}px;
            border-top-left-radius: ${tabRadius}px;
            border-top-right-radius: ${tabRadius}px;
            background-color: var(--tabbg);
            transition: background-color var(--tabbg-anim-s) ease;
        }

        .windowbar-radiusinvertleft, .windowbar-radiusinvertright {
            position: absolute;
            bottom: 0px;
            width: ${tabRadiusInvert}px;
            height: ${tabRadiusInvert}px;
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

        .windowbar-toolmenu {
            position: absolute;
            left: 0px;
            top: 100%;
            width: 100%;
            height: ${toolMenuHeight}px;
            background-color: var(--bw1b);
            box-sizing: border-box;
            z-index: 3;
        }

        .windowbar-tabicon {
            position: absolute;
            width: ${tabIconSize}px;
            height: ${tabIconSize}px;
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
            top: ${menuHeight - tabHeight + tabHeight / 2}px;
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
            
        .windowbar-tab[data-nextselected="true"], .windowbar-tab[data-nexthover="true"] {
            .windowbar-tabdivider {
                background-color: transparent;
                transition: background-color 0.1s ease;
            }
        }

        .windowbar-tabclose {
            position: absolute;
            width: ${tabIconSize}px;
            height: ${tabIconSize}px;
            top: 50%;
            translate: 0% -50%;
            color: transparent;
            transition: color 0.3s ease, background-color 0.3s ease;
            border-radius: 50%;
            --icon-scale: 0.9;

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
                transition: color 0.1s ease, background-color 0.3s ease;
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
            width: ${tabIconSize}px;
            height: ${tabIconSize}px;
            top: ${tabsPanelMargin + menuSpaceY + (tabHeight - tabIconSize) / 2}px;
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
    export let stylesheet = CssUtility.adoptStyle(source);
}