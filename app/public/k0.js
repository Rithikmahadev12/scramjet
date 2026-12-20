(function () {
	var a = atob,
		q = ["/b3r.js", "/c7k.js", "/c7x.js", "/m4t.js"],
		i = 0,
		d = document;
	function step() {
		if (i >= q.length) return;
		var s = d.createElement("script"),
			f = i;
		s.src = q[i++];
		s.onload = function () {
			if (f === 0) {
				window[a("VA==")] = window[a("TGliY3VybFRyYW5zcG9ydA==")];
			}
			step();
		};
		s.onerror = step;
		d.body.appendChild(s);
	}
	step();
})();
