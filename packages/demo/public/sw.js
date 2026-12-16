importScripts("/controller/controller.sw.js");

addEventListener("fetch", (e) => {
	if ($yebeseController.shouldRoute(e)) {
		e.respondWith($yebeseController.route(e));
	}
});
