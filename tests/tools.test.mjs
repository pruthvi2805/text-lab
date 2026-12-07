import test from "node:test";
import assert from "node:assert/strict";
import { processBase64 } from "../lib/tools/base64.ts";
import { convertCase } from "../lib/tools/case.ts";
import { parseColor } from "../lib/tools/color.ts";
import { computeDiff } from "../lib/tools/diff.ts";
import { generateAllHashes } from "../lib/tools/hash.ts";
import { encodeEntities, decodeEntities } from "../lib/tools/html-entities.ts";
import { formatJson, minifyJson } from "../lib/tools/json.ts";
import { decodeJwt } from "../lib/tools/jwt.ts";
import { processLines } from "../lib/tools/list.ts";
import { parseMarkdown } from "../lib/tools/markdown.ts";
import { testRegex } from "../lib/tools/regex.ts";
import { parseTimestamp } from "../lib/tools/timestamp.ts";
import { encodeUrl, decodeUrl, parseUrl } from "../lib/tools/url.ts";
import { generateUUID, validateUUID } from "../lib/tools/uuid.ts";
import { convert } from "../lib/tools/yaml.ts";

test("base64 encodes/decodes Unicode and URL-safe variants", () => {
  const sample = "Hello 🚀 世界 +/=";
  assert.equal(processBase64(processBase64(sample, "encode", "standard"), "decode", "standard"), sample);
  assert.equal(processBase64(processBase64(sample, "encode", "url-safe"), "decode", "url-safe"), sample);
  assert.equal(processBase64("", "encode", "standard"), "");
});

test("case converter handles empty and mixed text", () => {
  assert.equal(convertCase("", "camel"), "");
  assert.equal(convertCase("hello world_test", "camel"), "helloWorldTest");
  assert.equal(convertCase("helloWorldTest", "snake"), "hello_world_test");
});

test("color parser handles #000, rgb, and invalid input", () => {
  assert.equal(parseColor("#000").valid, true);
  assert.equal(parseColor("rgb(0, 0, 0)").valid, true);
  assert.equal(parseColor("not-a-color").valid, false);
});

test("computeDiff handles empty, additions, and removals", () => {
  assert.deepEqual(computeDiff("", "", "line").stats, { additions: 0, deletions: 0, unchanged: 0 });
  const res = computeDiff("a\nb", "a\nc", "line");
  assert.equal(res.stats.additions, 1);
  assert.equal(res.stats.deletions, 1);
});

test("generateAllHashes handles empty and valid strings", async () => {
  await assert.rejects(() => generateAllHashes(""), /Please enter text to hash/);
  const hashes = await generateAllHashes("hello");
  assert.equal(hashes.length, 4);
  assert.equal(hashes.find((h) => h.algorithm === "SHA-256")?.hash.length, 64);
});

test("html-entities roundtrips special chars", () => {
  const raw = `<script>&"'`;
  assert.equal(decodeEntities(encodeEntities(raw, "named").output).output, raw);
});

test("formatJson and minifyJson handle valid and invalid JSON", () => {
  assert.equal(formatJson('{"b":1,"a":2}', { indent: 2, sortKeys: true }), '{\n  "a": 2,\n  "b": 1\n}');
  assert.equal(minifyJson('{\n  "a": 1\n}'), '{"a":1}');
  assert.throws(() => formatJson("{bad"));
});

test("decodeJwt rejects malformed tokens", () => {
  assert.throws(() => decodeJwt("not.a.jwt"));
  assert.throws(() => decodeJwt(""));
});

test("processLines handles empty and sort/dedupe", () => {
  assert.equal(processLines("", { operation: "sort" }), "");
  assert.equal(processLines("b\na\na", { operation: "unique" }), "b\na");
});

test("parseMarkdown blocks javascript: and attribute-injection XSS", () => {
  const linkXss = parseMarkdown("[click](javascript:alert(1))");
  assert.equal(linkXss.html.includes("javascript:"), false);
  assert.equal(linkXss.html.includes("<a "), false);

  const imgXss = parseMarkdown('![alt](x" onerror="alert(1))');
  assert.equal(imgXss.html.includes('onerror="'), false);

  const safe = parseMarkdown("[Textsy](https://text.kpruthvi.com)");
  assert.equal(safe.html.includes('<a href="https://text.kpruthvi.com">Textsy</a>'), true);
});

test("testRegex handles zero-length matches without infinite loop", () => {
  const res = testRegex("a*", "bbb", { global: true, caseInsensitive: false, multiline: false, dotAll: false });
  assert.equal(res.matches.length, 4);
});

test("parseTimestamp handles 0, negative, and invalid input", () => {
  assert.equal(parseTimestamp("0", "seconds").unix, 0);
  assert.equal(parseTimestamp("-1", "seconds").unix, -1);
  assert.throws(() => parseTimestamp("not-a-date", "seconds"));
});

test("url helpers roundtrip and reject invalid URLs", () => {
  assert.equal(decodeUrl(encodeUrl("a b&c=1")), "a b&c=1");
  assert.throws(() => parseUrl("not a url"));
  assert.equal(parseUrl("https://text.kpruthvi.com/tools/json?a=1").hostname, "text.kpruthvi.com");
});

test("uuid generates and validates v4, v7, and nil", () => {
  assert.equal(validateUUID(generateUUID("v4").uuid).valid, true);
  assert.equal(validateUUID(generateUUID("v7").uuid).valid, true);
  assert.equal(validateUUID(generateUUID("nil").uuid).valid, true);
  assert.equal(validateUUID("invalid-uuid").valid, false);
});

test("yaml roundtrips JSON ↔ YAML", () => {
  const json = JSON.stringify({ a: 1, b: [true, "hi"] });
  const toYaml = convert(json, "json-to-yaml");
  assert.equal(toYaml.outputFormat, "YAML");
  const backToJson = convert(toYaml.output, "yaml-to-json");
  assert.deepEqual(JSON.parse(backToJson.output), { a: 1, b: [true, "hi"] });
});
