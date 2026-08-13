// --- @flowerloader/types ---

import { type FlowerAPI, LogSource } from "@flowerloader/api";
import type { GameDataCOAW, tGameMain } from "@flowerloader/coawtypes";
import { flowerCore } from "../../flowerful";

/**
 * This is how long flower waits in ms before setting up at the start
 * This will need to be configurable on a per-game basis
 */
const timeout = 10;
let loops = 0;

/**
 * This is where we store the logger window for coaw
 */
// this is jank but its how we define the window to get TS support
let logger = {} as { window: Window };

declare const tWgm: tGameMain;

const flowerAPI: FlowerAPI<GameDataCOAW> = {
	GetGameMain: () => {
		return { tGameMain: tWgm };
	},

	RegisterPatch(_obj, _methodName, _patch, _isPrefix) {
		throw new Error("Not implemented");
	},
};

const core: flowerCore<GameDataCOAW> = new flowerCore(
	new LogSource("Flower", WriteLog, WriteDebug),
	flowerAPI,
);

function WriteLog(title: string, message: string) {
	const logBody = logger.window.document.getElementById("log-body");
	const el = logger.window.document.createElement("div");
	el.className = "log-entry";
	el.innerHTML = `<div class="head">${title}</div>
                        <div class="body">${message}</div>`;

	logBody?.insertBefore(el, logBody.firstChild);
}

function WriteDebug(title: string, message: string) {
	if (core.Debug) WriteLog(`DEBUG ${title}`, message);
}

function SetupLogger() {
	//Logger window
	const url = "./flower/logger.html";

	const win = window.open(url, "Logger", "popup=1,width=600,height=800");
	if (!win) {
		console.error("Logger window was blocked");
		return;
	}

	win.addEventListener("load", () => {
		onLoggerWindowLoaded({
			window: win,
		});
	});
}

function onLoggerWindowLoaded(win: { window: Window }) {
	logger = win;
	//win.window.document.body.innerHTML += "<h2>Executable Started</h2>";

	//Goofy debug
	WriteLog("Loaded", `Loading took ${loops * timeout}ms to finish`);

	//Start patchloading here
	core.LoadAllPlugins("./flower");
}

function trySetup() {
	loops++;
	//console.log("Checking for setup");

	//cancel setup
	if (tWgm == null || tWgm.tGameCharactor == null) {
		//console.log("Running setup again later");
		//setup must retry later in the game
		window.setTimeout(() => {
			trySetup();
		}, timeout);
	} else {
		//console.log("Setting up now")
		SetupLogger();
	}
}

trySetup();

//pretty sure we don't need this
//export default function GetFlowerAPI() { return flowerAPI }
