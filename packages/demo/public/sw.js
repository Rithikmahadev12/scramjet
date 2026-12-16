importScripts("/controller/controller.sw.js");

addEventListener("fetch", (e) => {
	if ($ionjetController.shouldRoute(e)) {
		e.respondWith($ionjetController.route(e));
	}
});
