// Escape HTML content for safe emails
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Send email through Brevo
async function sendBrevoEmail(env, to, subject, htmlContent) {
  try {
    if (!env.BREVO_API_KEY || !to) {
      console.error("Brevo API key or recipient is missing.");
      return false;
    }

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": env.BREVO_API_KEY,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          sender: {
            name: "JIJASAM ENTERPRISE NIG LTD",
            email: "jijasamenterprisenigltd@gmail.com"
          },
          to: [{ email: to }],
          subject: subject,
          htmlContent: htmlContent
        })
      }
    );

    if (!response.ok) {
      console.error("Brevo error:", response.status);
      return false;
    }

    return true;

  } catch (error) {
    console.error("Email sending failed:", error);
    return false;
  }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" }
      });

    // Public booking submission
    if (url.pathname === "/api/bookings" && request.method === "POST") {
      try {
        const data = await request.json();

        const name = String(data.name || "").trim();
        const phone = String(data.phone || "").trim();
        const service = String(data.service || "").trim();

        if (!name || !phone || !service) {
          return json({ error: "Name, phone and service are required." }, 400);
        }

        const reference = "JJS" + crypto.randomUUID()
          .replace(/-/g, "").slice(0, 8).toUpperCase();

        await env.DB.prepare(`
          INSERT INTO bookings (
            booking_reference, customer_name, phone, email,
            service, travel_date, destination, details
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          reference,
          name,
          phone,
          String(data.email || ""),
          service,
          String(data.travel_date || ""),
          String(data.destination || ""),
          String(data.details || "")
        ).run();
const customerEmail = String(data.email || "").trim();

    const companyEmail = `
      <h2>New Booking Request</h2>
      <p><b>Reference:</b> ${escapeHtml(reference)}</p>
      <p><b>Customer:</b> ${escapeHtml(name)}</p>
      <p><b>Phone:</b> ${escapeHtml(phone)}</p>
      <p><b>Email:</b> ${escapeHtml(customerEmail || "Not provided")}</p>
      <p><b>Service:</b> ${escapeHtml(service)}</p>
      <p><b>Travel Date:</b> ${escapeHtml(data.travel_date || "Not specified")}</p>
      <p><b>Destination:</b> ${escapeHtml(data.destination || "Not specified")}</p>
      <p><b>Status:</b> Pending</p>
    `;

    await sendBrevoEmail(
      env,
      "jijasamenterprisenigltd@gmail.com",
      `New Booking Request - ${reference}`,
      companyEmail
    );

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      const customerMessage = `
        <h2>Booking Request Received</h2>
        <p>Dear ${escapeHtml(name)},</p>
        <p>Thank you for choosing JIJASAM ENTERPRISE NIG LTD.</p>
        <p>Your booking request has been received successfully.</p>
        <p><b>Reference:</b> ${escapeHtml(reference)}</p>
        <p><b>Service:</b> ${escapeHtml(service)}</p>
        <p><b>Travel Date:</b> ${escapeHtml(data.travel_date || "Not specified")}</p>
        <p><b>Destination:</b> ${escapeHtml(data.destination || "Not specified")}</p>
        <p><b>Status:</b> Pending</p>
        <p>Please keep your reference number to track your request.</p>
      `;

      await sendBrevoEmail(
        env,
        customerEmail,
        `Booking Received - ${reference}`,
        customerMessage
      );
    }
        return json({
          success: true,
          booking_reference: reference,
          message: "Booking received successfully."
        }, 201);

      } catch (error) {
        return json({ error: "Unable to save booking." }, 500);
      }
    }// Public service request submission
if (url.pathname === "/api/service-requests" &&
    request.method === "POST") {
  try {
    const data = await request.json();

    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();
    const category = String(data.category || "").trim();
    const service = String(data.service || "").trim();

    if (!name || !phone || !category || !service) {
      return json({
        error: "Name, phone, category and service are required."
      }, 400);
    }

    const reference = "JJS-SRV-" +
      crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();

    await env.DB.prepare(`
      INSERT INTO service_requests (
        request_reference,
        customer_name,
        phone,
        email,
        service_category,
        service_type,
        details
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      reference,
      name,
      phone,
      String(data.email || ""),
      category,
      service,
      String(data.details || "")
    ).run();
const customerEmail = String(data.email || "").trim();

const companyMessage = `
  <h2>New NIN/BVN Service Request</h2>
  <p><b>Reference:</b> ${escapeHtml(reference)}</p>
  <p><b>Customer:</b> ${escapeHtml(name)}</p>
  <p><b>Phone:</b> ${escapeHtml(phone)}</p>
  <p><b>Email:</b> ${escapeHtml(customerEmail || "Not provided")}</p>
  <p><b>Category:</b> ${escapeHtml(category)}</p>
  <p><b>Service:</b> ${escapeHtml(service)}</p>
  <p><b>Details:</b> ${escapeHtml(data.details || "Not provided")}</p>
  <p><b>Status:</b> Pending</p>
`;

await sendBrevoEmail(
  env,
  "jijasamenterprisenigltd@gmail.com",
  `New ${category} Service Request - ${reference}`,
  companyMessage
);

if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
  const customerMessage = `
    <h2>Service Request Received</h2>
    <p>Dear ${escapeHtml(name)},</p>
    <p>Thank you for choosing JIJASAM ENTERPRISE NIG LTD.</p>
    <p>Your service request has been received successfully.</p>
    <p><b>Reference:</b> ${escapeHtml(reference)}</p>
    <p><b>Category:</b> ${escapeHtml(category)}</p>
    <p><b>Service:</b> ${escapeHtml(service)}</p>
    <p><b>Status:</b> Pending</p>
    <p>Please keep your reference number to track your request.</p>
  `;

  await sendBrevoEmail(
    env,
    customerEmail,
    `${category} Service Request Received - ${reference}`,
    customerMessage
  );
}
    return json({
      success: true,
      request_reference: reference,
      message: "Service request received successfully."
    }, 201);

  } catch (error) {
    return json({
      error: "Unable to save service request."
    }, 500);
  }
}
// Public customer tracking
if (url.pathname === "/api/track" && request.method === "GET") {
  try {
    const reference = String(
      url.searchParams.get("reference") || ""
    ).trim().toUpperCase();

    if (!reference) {
      return json({ error: "Please enter your reference number." }, 400);
    }

    // Check travel bookings
    const booking = await env.DB.prepare(`
      SELECT booking_reference, service, travel_date,
             destination, status, created_at
      FROM bookings
      WHERE booking_reference = ?
    `).bind(reference).first();

    if (booking) {
      return json({
        success: true,
        type: "Booking",
        reference: booking.booking_reference,
        service: booking.service,
        travel_date: booking.travel_date,
        destination: booking.destination,
        status: booking.status,
        created_at: booking.created_at
      });
    }

    // Check other service requests
    const serviceRequest = await env.DB.prepare(`
      SELECT request_reference, service_category,
             service_type, status, created_at
      FROM service_requests
      WHERE request_reference = ?
    `).bind(reference).first();

    if (serviceRequest) {
      return json({
        success: true,
        type: "Service Request",
        reference: serviceRequest.request_reference,
        category: serviceRequest.service_category,
        service: serviceRequest.service_type,
        status: serviceRequest.status,
        created_at: serviceRequest.created_at
      });
    }

    return json({
      success: false,
      error: "Reference number not found."
    }, 404);

  } catch (error) {
    return json({
      error: "Unable to check request status."
    }, 500);
  }
}
  // Protected admin routes
    if (url.pathname.startsWith("/api/admin/")) {
      const token = request.headers.get("X-Admin-Token");

      if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
        return json({ error: "Unauthorized" }, 401);
      }

      // View all bookings
      if (url.pathname === "/api/admin/bookings" &&
          request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT * FROM bookings ORDER BY created_at DESC"
        ).all();

        return json(result.results);
      }

      // View all service requests
      if (url.pathname === "/api/admin/service-requests" &&
          request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT * FROM service_requests ORDER BY created_at DESC"
        ).all();

        return json(result.results);
      }

      // Update service request status
      if (url.pathname === "/api/admin/service-request-status" &&
          request.method === "PATCH") {
        const data = await request.json();

        const allowed = [
          "Pending", "Processing", "Confirmed", "Cancelled", "Completed"
        ];

        if (!allowed.includes(data.status) || !data.reference) {
          return json({ error: "Invalid reference or status." }, 400);
        }

        const oldRequest = await env.DB.prepare("SELECT request_reference, customer_name, email, service_category, service_type, status FROM service_requests WHERE request_reference = ?").bind(data.reference).first();

if (!oldRequest) {
return json({ error: "Service request not found." }, 404);
}

const result = await env.DB.prepare(
"UPDATE service_requests SET status = ? WHERE request_reference = ?"
).bind(data.status, data.reference).run();

if (result.meta.changes > 0 &&
oldRequest.email &&
oldRequest.status !== data.status &&
/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(oldRequest.email)) {

const statusMessage = `
  <h2>Service Request Status Updated</h2>
  <p>Dear ${escapeHtml(oldRequest.customer_name)},</p>
  <p>Your service request status has been updated.</p>
  <p><b>Reference:</b> ${escapeHtml(oldRequest.request_reference)}</p>
  <p><b>Category:</b> ${escapeHtml(oldRequest.service_category)}</p>
  <p><b>Service:</b> ${escapeHtml(oldRequest.service_type)}</p>
  <p><b>Previous Status:</b> ${escapeHtml(oldRequest.status)}</p>
  <p><b>New Status:</b> ${escapeHtml(data.status)}</p>
  <p>Thank you for choosing JIJASAM ENTERPRISE NIG LTD.</p>
`;
await sendBrevoEmail(
  env,
  oldRequest.email,
  `Your ${oldRequest.service_category} Request Status Updated - ${oldRequest.request_reference}`,
  statusMessage
);

}



        return json({
          success: true,
          updated: result.meta.changes
        });
      }

            // Update booking status and notify customer by email
      if (url.pathname === "/api/admin/status" &&
          request.method === "PATCH") {
        const data = await request.json();

        const allowed = [
          "Pending", "Processing", "Confirmed", "Cancelled"
        ];

        if (!allowed.includes(data.status) || !data.reference) {
          return json({ error: "Invalid reference or status." }, 400);
        }

        const oldBooking = await env.DB.prepare(`
          SELECT booking_reference, customer_name, email,
                 service, travel_date, destination, status
          FROM bookings
          WHERE booking_reference = ?
        `).bind(data.reference).first();

        if (!oldBooking) {
          return json({ error: "Booking not found." }, 404);
        }

        const result = await env.DB.prepare(
          "UPDATE bookings SET status = ? WHERE booking_reference = ?"
        ).bind(data.status, data.reference).run();

        if (result.meta.changes > 0 &&
            oldBooking.email &&
            oldBooking.status !== data.status &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(oldBooking.email)) {

          const statusMessage = `
            <h2>Booking Status Updated</h2>
            <p>Dear ${escapeHtml(oldBooking.customer_name)},</p>
            <p>Your booking status has been updated.</p>
            <p><b>Reference:</b> ${escapeHtml(oldBooking.booking_reference)}</p>
            <p><b>Service:</b> ${escapeHtml(oldBooking.service)}</p>
            <p><b>Destination:</b> ${escapeHtml(oldBooking.destination || "Not specified")}</p>
            <p><b>Travel Date:</b> ${escapeHtml(oldBooking.travel_date || "Not specified")}</p>
            <p><b>Previous Status:</b> ${escapeHtml(oldBooking.status)}</p>
            <p><b>New Status:</b> ${escapeHtml(data.status)}</p>
            <p>Thank you for choosing JIJASAM ENTERPRISE NIG LTD.</p>
          `;

          await sendBrevoEmail(
            env,
            oldBooking.email,
            `Your Booking Status Updated - ${oldBooking.booking_reference}`,
            statusMessage
          );
        }

        return json({
          success: true,
          updated: result.meta.changes
        });
      }
      if (url.pathname === "/api/admin/status" &&
          request.method === "PATCH") {
        const data = await request.json();

        const allowed = [
          "Pending", "Processing", "Confirmed", "Cancelled"
        ];

        if (!allowed.includes(data.status) || !data.reference) {
          return json({ error: "Invalid reference or status." }, 400);
        }

        const result = await env.DB.prepare(
          "UPDATE bookings SET status = ? WHERE booking_reference = ?"
        ).bind(data.status, data.reference).run();

        return json({
          success: true,
          updated: result.meta.changes
        });
      }
    }

    // Serve the existing website
    return env.ASSETS.fetch(request);
  }
};
