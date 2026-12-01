import assert from "node:assert/strict";
import { test } from "node:test";

const { customerConfirmationEmail, firstName } = await import("../src/lib/email.ts");

function lead(overrides = {}) {
  return {
    name: "jane Doe",
    phone: "9165550100",
    email: "jane@example.com",
    city: "Rocklin",
    service: "permanent-christmas-lights",
    preferredContact: "text",
    message: "",
    ...overrides,
  };
}

test("greets by first name, skipping titles", () => {
  assert.equal(firstName("jane Doe"), "Jane");
  assert.equal(firstName("Mr. John Smith"), "John");
  assert.equal(firstName("  "), "");
  assert.equal(firstName("123"), "");
  assert.match(customerConfirmationEmail(lead({ name: "  " })).text, /^Hi there,/);
});

test("lights email asks for address, date, and optional photos", () => {
  const mail = customerConfirmationEmail(lead());
  assert.equal(mail.subject, "Next step for your permanent lights estimate");
  assert.match(mail.text, /^Hi Jane,/);
  assert.match(mail.text, /reaching out about permanent Christmas lights/);
  assert.match(mail.text, /1\. Your address/);
  assert.match(mail.text, /date or week you'd like your lights installed/);
  assert.match(mail.text, /photos of your house showing where you'd like the lights/);
  assert.match(mail.text, /completely optional/);
  assert.match(mail.text, /do my best to accommodate/);
  assert.match(mail.text, /in touch by text soon/);
  assert.match(mail.html, /Hi Jane,/);
});

test("bin cleaning skips the photo ask", () => {
  const mail = customerConfirmationEmail(lead({ service: "trash-bin-cleaning" }));
  assert.doesNotMatch(mail.text, /photos/);
  assert.doesNotMatch(mail.html, /photos/);
});

test("multiple or unknown service uses generic wording", () => {
  for (const service of ["multiple", "something-new"]) {
    const mail = customerConfirmationEmail(lead({ service, preferredContact: "call" }));
    assert.equal(mail.subject, "Next step for your estimate");
    assert.match(mail.text, /reaching out about your project/);
    assert.match(mail.text, /in touch with a call soon/);
  }
});

test("customer text is escaped in html", () => {
  const mail = customerConfirmationEmail(lead({ name: "<b>Eve</b>", message: "<script>" }));
  assert.doesNotMatch(mail.html, /<script>|<b>Eve/);
});
