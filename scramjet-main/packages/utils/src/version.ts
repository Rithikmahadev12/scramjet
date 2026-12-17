import { versionInfo as sableVersionInfo } from "@m/sable";
import { versionInfo as controllerVersionInfo } from "@m/sable-controller";
import parse from "semver/functions/parse";

declare const SABLE_EXPECTED_VERSION: string;
declare const CONTROLLER_EXPECTED_VERSION: string;
declare const VERSION: string;
declare const COMMITHASH: string;
declare const BUILDDATE: string;

export const versionInfo = {
	version: VERSION,
	build: COMMITHASH,
	date: BUILDDATE,
};

// release versions are compatible if major.minor match (any patch)
// prerelease versions must match exactly
function isCompatible(expected: string, actual: string): boolean {
	const e = parse(expected);
	const a = parse(actual);
	if (!e || !a) return false;

	if (e.prerelease.length > 0 || a.prerelease.length > 0) {
		return e.compare(a) === 0;
	}

	return e.major === a.major && e.minor === a.minor;
}

// describe the range of versions isCompatible accepts, e.g. 2.0.x for 2.0.67
function expectedRange(expected: string): string {
	const e = parse(expected);
	if (!e) return expected;

	// prerelease versions have to match exactly
	if (e.prerelease.length > 0) return e.version;

	return `${e.major}.${e.minor}.x`;
}

function assertVersionCompatible(
	packageName: string,
	expected: string,
	actual: string,
) {
	if (!isCompatible(expected, actual)) {
		throw new Error(
			`${packageName} version mismatch: this build expects ${expectedRange(expected)}, but the loaded runtime is ${actual}`,
		);
	}
}

export function assertDependencyVersions() {
	if (typeof sableVersionInfo === "undefined") {
		console.error("@m/sable is not loaded. Load sable before sable-utils.");
	}

	assertVersionCompatible(
		"@m/sable",
		SABLE_EXPECTED_VERSION,
		sableVersionInfo.version,
	);

	if (typeof controllerVersionInfo === "undefined") {
		console.error(
			"@m/sable-controller is not loaded. Load the controller before sable-utils.",
		);
	}

	assertVersionCompatible(
		"@m/sable-controller",
		CONTROLLER_EXPECTED_VERSION,
		controllerVersionInfo.version,
	);
}
