import assert from "node:assert/strict";
import { countryId, originSentence } from "../lib/origins.ts";

assert.equal(countryId("Rusya"), "643");
assert.equal(countryId(" çin "), "156");
assert.equal(countryId("Lübnan"), "422");
assert.equal(countryId("Atlantis"), null);
assert.match(
  originSentence({
    fullName: "Lina Haddad",
    companyName: "Marmara Gıda A.Ş.",
    jobTitle: "Laboratuvar teknisyeni",
    statusLabel: "Çalışıyor",
    arrival: "28.06.2026",
    passportExpired: true,
  }),
  /Pasaportunun süresi dolmuş/,
);
console.log("check-origins: ok");
