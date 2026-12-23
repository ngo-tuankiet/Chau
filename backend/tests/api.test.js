const { describe, it, before } = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = process.env.TEST_API_URL || "http://localhost:3000/api";

let userToken = "";
let adminToken = "";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {}
  return { status: res.status, ok: res.ok, body };
}

describe("Hotel Management API Tests", () => {
  before(async () => {
    const uRes = await request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nguyenvana@gmail.com", password: "123456" }),
    });
    assert.equal(uRes.status, 200);
    userToken = uRes.body?.token || uRes.body?.data?.token;
    assert.ok(userToken);

    const aRes = await request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@gmail.com", password: "123456" }),
    });
    assert.equal(aRes.status, 200);
    adminToken = aRes.body?.token || aRes.body?.data?.token;
    assert.ok(adminToken);
  });

  it("blocks admin routes without token (401) and with user token (403)", async () => {
    const adminPaths = ["/admin/users", "/admin/rooms", "/admin/bookings", "/admin/contacts"];
    for (const path of adminPaths) {
      const noAuth = await request(path);
      assert.equal(noAuth.status, 401, `${path} should return 401 without token`);

      const userAuth = await request(path, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.equal(userAuth.status, 403, `${path} should return 403 for normal user`);

      const adminAuth = await request(path, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(adminAuth.status, 200, `${path} should return 200 for admin`);
    }
  });

  it("searches room types and loads user bookings", async () => {
    const roomsRes = await request("/room-types?check_in_date=2026-12-26&check_out_date=2026-12-28&adults=2");
    assert.equal(roomsRes.status, 200);

    const bookingsRes = await request("/user/bookings", {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(bookingsRes.status, 200);
  });

  it("applies 5-step dynamic pricing, floor price clamp, and best promotion", async () => {
    const hdr = { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" };
    try {
      await request("/admin/room-types/9", {
        method: "PATCH",
        headers: hdr,
        body: JSON.stringify({
          auto_discount_enabled: false,
          floor_price: 750000,
          vacancy_threshold: 70,
          auto_discount_percent: 20,
        }),
      });

      const offPreview = await request("/bookings2/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          check_in_date: "2026-12-26",
          check_out_date: "2026-12-27",
          rooms: [{ room_type_id: 9, quantity: 1 }],
        }),
      });
      assert.equal(offPreview.status, 200);
      assert.equal(offPreview.body.data.rooms[0].effective_price, 800000);

      await request("/admin/room-types/9", {
        method: "PATCH",
        headers: hdr,
        body: JSON.stringify({
          auto_discount_enabled: true,
          floor_price: 750000,
          vacancy_threshold: 70,
          auto_discount_percent: 20,
        }),
      });

      const onPreview = await request("/bookings2/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          check_in_date: "2026-12-26",
          check_out_date: "2026-12-27",
          rooms: [{ room_type_id: 9, quantity: 1 }],
        }),
      });
      assert.equal(onPreview.status, 200);
      assert.equal(onPreview.body.data.rooms[0].effective_price, 750000);
      assert.ok(onPreview.body.data.rooms[0].total_price_after_discount >= 750000);
    } finally {
      await request("/admin/room-types/9", {
        method: "PATCH",
        headers: hdr,
        body: JSON.stringify({
          auto_discount_enabled: true,
          floor_price: null,
          vacancy_threshold: 70,
          auto_discount_percent: 10,
        }),
      });
    }
  });

  it("runs admin room CRUD and prevents duplicate room number", async () => {
    const hdr = { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" };
    const createRes = await request("/admin/rooms", {
      method: "POST",
      headers: hdr,
      body: JSON.stringify({
        room_number: "TEST-AUTO-999",
        room_type_id: 9,
        floor: 9,
        status: "available",
        is_active: true,
      }),
    });
    assert.equal(createRes.status, 201);
    const roomId = createRes.body.data.room_id;

    const dupRes = await request("/admin/rooms", {
      method: "POST",
      headers: hdr,
      body: JSON.stringify({
        room_number: "TEST-AUTO-999",
        room_type_id: 9,
        floor: 9,
        status: "available",
        is_active: true,
      }),
    });
    assert.equal(dupRes.status, 400);

    const delRes = await request(`/admin/rooms/${roomId}`, {
      method: "DELETE",
      headers: hdr,
    });
    assert.equal(delRes.status, 200);
  });

  it("submits contact message and lets admin read and delete it", async () => {
    const hdr = { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" };
    const postRes = await request("/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        phone: "0900000000",
        subject: "booking",
        message: "Test contact message",
      }),
    });
    assert.equal(postRes.status, 201);
    const contactId = postRes.body.data.contact_id;

    const patchRes = await request(`/admin/contacts/${contactId}/status`, {
      method: "PATCH",
      headers: hdr,
      body: JSON.stringify({ status: "read" }),
    });
    assert.equal(patchRes.status, 200);

    const delRes = await request(`/admin/contacts/${contactId}`, {
      method: "DELETE",
      headers: hdr,
    });
    assert.equal(delRes.status, 200);
  });
});
