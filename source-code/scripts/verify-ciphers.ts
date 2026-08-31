// التحقق من صحة الحمولات المشفرة لتحديات CTF
const rot13 = (s) =>
  s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));

const caesar = (s, k) =>
  s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + k) % 26) + 97));

const toHex = (s) => [...s].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");

const xorHex = (s, key) =>
  [...s].map((c, i) => (c.charCodeAt(0) ^ key.charCodeAt(i % key.length)).toString(16).padStart(2, "0")).join("");

const b64 = (s) => Buffer.from(s).toString("base64");

const jwtPayload = (obj) =>
  Buffer.from(JSON.stringify(obj))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

console.log("1. b64(flag{b4s364_i3_n0t_encrypti0n}) =", b64("flag{b4s364_i3_n0t_encrypti0n}"));
console.log("2. rot13(flag{rot13_conversion}) =", rot13("flag{rot13_conversion}"));
console.log("3. hex(flag{hex_is_easy}) =", toHex("flag{hex_is_easy}"));
console.log("4. caesar+7(flag{caesar_shift_7}) =", caesar("flag{caesar_shift_7}", 7));
console.log("5. xor(flag{X0r_1s_r3v3rs1bl3}, cyber) =", xorHex("flag{X0r_1s_r3v3rs1bl3}", "cyber"));
console.log("6. jwt payload =", jwtPayload({ flag: "flag{jwt_p4yl04d_l34k}" }));
console.log("7. rot13(reverse(flag{n0_ju5t_f0r_f4n})) =", rot13("flag{n0_ju5t_f0r_f4n}".split("").reverse().join("")));
console.log("8. md5(password) = 5f4dcc3b5aa765d61d8327deb882cf99 (known)");
// فك التشفير العكسي للتحقق
const fromHex = (h) => {
  let r = "";
  for (let i = 0; i < h.length; i += 2) r += String.fromCharCode(parseInt(h.substr(i, 2), 16));
  return r;
};
const unXor = (h, key) =>
  fromHex(h)
    .split("")
    .map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length)))
    .join("");
console.log("verify xor decrypt:", unXor(xorHex("flag{X0r_1s_r3v3rs1bl3}", "cyber"), "cyber"));
console.log("verify caesar decrypt:", caesar(caesar("flag{caesar_shift_7}", 7), 19));
