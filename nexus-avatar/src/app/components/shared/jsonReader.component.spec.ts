import { expect, test } from "vitest";
import testjson from "../../../assets/test_assets/testjson.json";
import { read_json } from "./jsonReader.component";
import { getJsonError_ready } from "./jsonReader.component.harness";

test("Read the json file for the value", () => {
	expect(read_json(testjson, "test-item")).toBe("Test_value");
});

test("Returns an empty string and logs when reading throws", () => {
	const { error, jsonfile, consoleError } = getJsonError_ready("Read failed");

	expect(read_json(jsonfile, "test-item")).toBe("");
	expect(consoleError).toHaveBeenCalledWith(error);

	consoleError.mockRestore();
});
